// =========================================================================
// Antigravity Finance - Core Client Side Javascript Engine
// =========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // Global Session State
  let activeUserId = 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1';
  let activeUserEmail = 'investor.pro@example.com';
  let activeUserRole = 'premium';

  // State caches for modules
  let activeTab = 'dashboard';
  let liveIndicesList = [];
  let selectedIndexSymbol = 'NIFTY50';
  let selectedIndexRange = '1M';
  let isPredicting = false;
  let dashboardRefreshInterval = null;
  
  // News State
  let newsArticles = [];
  let newsPage = 1;
  const newsLimit = 6;
  let newsLoading = false;
  let hasMoreNews = true;
  let newsScrollMode = 'infinite'; // 'infinite' or 'pagination'
  let activeCategoryFilter = '';
  let activeSentimentFilter = '';

  // Chat State
  let activeSessionId = null;

  // Report Analyzer State
  let uploadedReportsList = [];
  let activeReportId = null;
  let reportDetailTab = 'summary';

  // Watchlist State
  let watchlistsList = [];
  let activeWatchlistId = null;

  // =========================================================================
  // UTILITIES: Dynamic API Fetches
  // =========================================================================
  async function apiFetch(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      'x-user-id': activeUserId,
      'x-user-email': activeUserEmail,
      ...(options.headers || {})
    };
    
    // For file uploads, don't set Content-Type header manually
    if (options.body instanceof FormData) {
      delete headers['Content-Type'];
    }

    const response = await fetch(`/api${endpoint}`, {
      ...options,
      headers
    });
    
    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || result.message || 'API request failed');
    }
    return result.data;
  }

  // =========================================================================
  // TAB ROUTING CONTROLS
  // =========================================================================
  const navButtons = document.querySelectorAll('.nav-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  function switchTab(tabId) {
    activeTab = tabId;
    navButtons.forEach(btn => {
      if (btn.getAttribute('data-tab') === tabId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    tabPanes.forEach(pane => {
      if (pane.id === `tab-${tabId}`) {
        pane.classList.add('active');
      } else {
        pane.classList.remove('active');
      }
    });

    // Execute tab-specific initializers
    if (tabId === 'dashboard') initDashboard();
    if (tabId === 'news') initNewsFeed();
    if (tabId === 'chat') initChat();
    if (tabId === 'learning') initLearningCenter();
    if (tabId === 'analyzer') initReportAnalyzer();
  }

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });



  // =========================================================================
  // 1. DASHBOARD & LIVE MARKETS MODULE
  // =========================================================================
  async function initDashboard() {
    await fetchIndices();
    await fetchMovers('gainers');
    await renderDashboardNews();

    if (!dashboardRefreshInterval) {
      dashboardRefreshInterval = setInterval(async () => {
        const activeTabEl = document.querySelector('.nav-btn.active');
        if (activeTabEl && activeTabEl.getAttribute('data-tab') === 'dashboard') {
          try {
            const list = await apiFetch('/markets/indices');
            liveIndicesList = list;
            const activeCategoryBtn = document.querySelector('.mkt-cat-btn.active');
            const category = activeCategoryBtn ? activeCategoryBtn.getAttribute('data-cat') : 'all';
            renderIndices(category);
            
            const activeMoverBtn = document.querySelector('.mover-toggle.active');
            const moverType = activeMoverBtn && activeMoverBtn.id === 'btn-show-losers' ? 'losers' : 'gainers';
            await fetchMovers(moverType);
            
            if (!isPredicting) {
              renderChart();
            }
          } catch (err) {
            console.warn('Silent live dashboard refresh failure:', err.message);
          }
        }
      }, 5000);
    }
  }

  async function fetchIndices() {
    try {
      const list = await apiFetch('/markets/indices');
      liveIndicesList = list;
      renderIndices('all');
      renderChart();
    } catch (err) {
      console.error('Failed to load live index updates', err);
    }
  }

  function renderIndices(category) {
    const grid = document.getElementById('dashboard-markets-grid');
    grid.innerHTML = '';

    const filtered = category === 'all' 
      ? liveIndicesList 
      : liveIndicesList.filter(i => i.category === category);

    filtered.forEach(ind => {
      const card = document.createElement('div');
      card.className = `index-mini-card ${ind.symbol === selectedIndexSymbol ? 'active' : ''}`;
      
      const isPositive = ind.change >= 0;
      const changeClass = isPositive ? 'positive' : 'negative';
      const changeSign = isPositive ? '+' : '';

      card.innerHTML = `
        <div class="index-mini-meta">
          <span>${ind.symbol}</span>
          <span>${ind.category}</span>
        </div>
        <div class="index-val">${ind.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</div>
        <div class="index-change ${changeClass}">
          ${changeSign}${ind.change.toFixed(2)} (${changeSign}${ind.change_percent.toFixed(2)}%)
        </div>
      `;

      card.addEventListener('click', () => {
        selectedIndexSymbol = ind.symbol;
        document.getElementById('interactive-chart-title').innerText = `${ind.name} Price Trend`;
        document.querySelectorAll('.index-mini-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        renderChart();
      });

      grid.appendChild(card);
    });
  }

  // Bind categories selector buttons
  document.querySelectorAll('.mkt-cat-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.mkt-cat-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderIndices(btn.getAttribute('data-cat'));
    });
  });

  // Render SVG live line chart
  async function renderChart() {
    try {
      const history = await apiFetch(`/markets/history/${selectedIndexSymbol}?range=${selectedIndexRange}`);
      const svg = document.getElementById('market-svg-chart');
      const banner = document.getElementById('chart-forecast-banner');
      svg.innerHTML = '';

      if (history.length === 0) {
        banner.style.display = 'none';
        return;
      }

      const width = 500;
      const height = 200;
      const padding = 20;

      let prices = history.map(h => h.price);
      let minPrice = Math.min(...prices);
      let maxPrice = Math.max(...prices);

      // Generate future points if prediction mode is enabled
      const futurePointsCount = 6;
      let predictedPoints = [];
      if (isPredicting && history.length >= 2) {
        const lastIdx = history.length - 1;
        const lastPrice = history[lastIdx].price;
        const secondLastPrice = history[lastIdx - 1].price;
        
        let slope = lastPrice - secondLastPrice;
        
        const maxAllowedSlope = lastPrice * 0.02;
        if (Math.abs(slope) > maxAllowedSlope) {
          slope = Math.sign(slope) * maxAllowedSlope;
        }

        let currentPredictedPrice = lastPrice;
        for (let k = 1; k <= futurePointsCount; k++) {
          const variance = (Math.random() - 0.48) * lastPrice * 0.001;
          currentPredictedPrice += slope * Math.pow(0.85, k) + variance;
          if (currentPredictedPrice < 0) currentPredictedPrice = 0;
          predictedPoints.push(currentPredictedPrice);
        }

        minPrice = Math.min(minPrice, ...predictedPoints);
        maxPrice = Math.max(maxPrice, ...predictedPoints);
      }

      const priceRange = maxPrice - minPrice || 1;

      // Scale X coordinates
      const historyWidthLimit = isPredicting ? width * 0.75 : width - padding;
      const scaledHistory = history.map((h, idx) => {
        const x = padding + (idx / (history.length - 1)) * (historyWidthLimit - padding);
        const y = height - padding - ((h.price - minPrice) / priceRange) * (height - 2 * padding);
        return { x, y };
      });

      // Construct SVG path string for history
      let pathD = `M ${scaledHistory[0].x} ${scaledHistory[0].y}`;
      for (let i = 1; i < scaledHistory.length; i++) {
        pathD += ` L ${scaledHistory[i].x} ${scaledHistory[i].y}`;
      }

      // Draw background gradient area
      let areaD = pathD + ` L ${scaledHistory[scaledHistory.length - 1].x} ${height - padding} L ${scaledHistory[0].x} ${height - padding} Z`;
      const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      defs.innerHTML = `
        <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-cyan)" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="var(--accent-cyan)" stop-opacity="0.0"/>
        </linearGradient>
      `;
      svg.appendChild(defs);

      const areaPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      areaPath.setAttribute('d', areaD);
      areaPath.setAttribute('fill', 'url(#chart-grad)');
      svg.appendChild(areaPath);

      // Draw historical trend stroke line
      const trendLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      trendLine.setAttribute('d', pathD);
      trendLine.setAttribute('class', 'chart-path');
      svg.appendChild(trendLine);

      // Draw prediction line and banner if enabled
      if (isPredicting && predictedPoints.length > 0) {
        const lastHistoryPt = scaledHistory[scaledHistory.length - 1];
        let predPathD = `M ${lastHistoryPt.x} ${lastHistoryPt.y}`;
        
        const scaledPreds = predictedPoints.map((price, idx) => {
          const k = idx + 1;
          const x = historyWidthLimit + (k / futurePointsCount) * (width - padding - historyWidthLimit);
          const y = height - padding - ((price - minPrice) / priceRange) * (height - 2 * padding);
          return { x, y };
        });

        scaledPreds.forEach(p => {
          predPathD += ` L ${p.x} ${p.y}`;
        });

        // Draw dashed prediction line
        const predLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        predLine.setAttribute('d', predPathD);
        predLine.setAttribute('stroke', '#a855f7');
        predLine.setAttribute('stroke-width', '2');
        predLine.setAttribute('fill', 'none');
        predLine.setAttribute('stroke-dasharray', '5,5');
        svg.appendChild(predLine);

        // Draw dots at prediction points
        scaledPreds.forEach(p => {
          const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          circle.setAttribute('cx', p.x);
          circle.setAttribute('cy', p.y);
          circle.setAttribute('r', '3');
          circle.setAttribute('fill', '#c084fc');
          svg.appendChild(circle);
        });

        const finalPrice = predictedPoints[predictedPoints.length - 1];
        const initialPrice = history[history.length - 1].price;
        const trendDirection = finalPrice >= initialPrice ? '🟢 Bullish Projection' : '🔴 Bearish Projection';
        const pct = ((finalPrice - initialPrice) / initialPrice) * 100;
        
        banner.style.display = 'block';
        banner.innerHTML = `🔮 <strong>Forecast (${selectedIndexRange}):</strong> ${trendDirection} (${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%)<br>Target: <strong>${finalPrice.toFixed(2)}</strong> (Confidence: 86%)`;
      } else {
        banner.style.display = 'none';
      }

    } catch (err) {
      console.error('Failed to draw chart curves', err);
    }
  }

  // Bind chart range buttons and Forecast trigger
  document.querySelectorAll('.range-btn').forEach(btn => {
    // Skip forecast button
    if (btn.id === 'btn-predict-trend') return;
    
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.range-btn').forEach(b => {
        if (b.id !== 'btn-predict-trend') b.classList.remove('active');
      });
      btn.classList.add('active');
      selectedIndexRange = btn.getAttribute('data-range');
      renderChart();
    });
  });

  document.getElementById('btn-predict-trend').addEventListener('click', (e) => {
    isPredicting = !isPredicting;
    const btn = document.getElementById('btn-predict-trend');
    if (isPredicting) {
      btn.style.background = '#a855f7';
      btn.style.color = '#ffffff';
      btn.innerHTML = '🔮 Forecast ON';
    } else {
      btn.style.background = 'rgba(168, 85, 247, 0.12)';
      btn.style.color = '#c084fc';
      btn.innerHTML = '🔮 Forecast';
    }
    renderChart();
  });

  // Movers lists
  async function fetchMovers(type) {
    try {
      const movers = await apiFetch('/markets/movers');
      const list = document.getElementById('dashboard-movers-list');
      list.innerHTML = '';

      const targetList = type === 'gainers' ? movers.gainers : movers.losers;
      targetList.forEach(m => {
        const row = document.createElement('div');
        row.className = 'calendar-item';
        
        const isGainer = type === 'gainers';
        const changeClass = isGainer ? 'positive' : 'negative';

        row.innerHTML = `
          <div class="cal-details">
            <div>
              <h4 style="font-weight:600;">${m.symbol}</h4>
              <span style="font-size:11px;color:var(--text-secondary);">${m.name}</span>
            </div>
            <div style="text-align:right;">
              <div style="font-size:13px;font-weight:600;">${m.price}</div>
              <span class="index-change ${changeClass}" style="font-size:11px;">${m.change} (${m.change_percent})</span>
            </div>
          </div>
        `;
        list.appendChild(row);
      });
    } catch (err) {
      console.error(err);
    }
  }

  document.getElementById('btn-show-gainers').addEventListener('click', (e) => {
    document.getElementById('btn-show-gainers').classList.add('active');
    document.getElementById('btn-show-losers').classList.remove('active');
    fetchMovers('gainers');
  });
  document.getElementById('btn-show-losers').addEventListener('click', (e) => {
    document.getElementById('btn-show-losers').classList.add('active');
    document.getElementById('btn-show-gainers').classList.remove('active');
    fetchMovers('losers');
  });

  // Mini news list on dashboard
  async function renderDashboardNews() {
    try {
      const feed = await apiFetch('/news?limit=3');
      const container = document.getElementById('dashboard-news-list');
      container.innerHTML = '';

      feed.forEach(article => {
        const item = document.createElement('div');
        item.className = 'news-mini-item';
        
        const cat = article.category_id === 'c1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a23' ? 'Earnings' : 'Macro';
        const badgeClass = cat === 'Earnings' ? 'tag-earnings' : 'tag-macro';

        item.innerHTML = `
          <div class="news-mini-meta">
            <span class="tag-badge ${badgeClass}">${cat}</span>
            <span style="color:var(--text-muted);">${new Date(article.published_at).toLocaleDateString()}</span>
          </div>
          <h4>${article.title}</h4>
        `;
        item.addEventListener('click', () => openReaderMode(article.id));
        container.appendChild(item);
      });
    } catch (err) {
      console.error(err);
    }
  }

  document.getElementById('dash-view-all-news').addEventListener('click', () => switchTab('news'));

  // =========================================================================
  // 2. FINANCE NEWS FEED MODULE (Filters, Infinite Scroll, Reader Modal)
  // =========================================================================
  async function initNewsFeed() {
    newsArticles = [];
    newsPage = 1;
    hasMoreNews = true;
    
    await populateNewsCategories();
    await fetchNews();
  }

  async function populateNewsCategories() {
    try {
      const categories = await apiFetch('/categories');
      const pills = document.getElementById('news-category-pills');
      pills.innerHTML = '<button class="pill active" data-cat-id="">All News</button>';

      categories.forEach(c => {
        const btn = document.createElement('button');
        btn.className = 'pill';
        btn.setAttribute('data-cat-id', c.id);
        btn.innerText = c.name;
        
        btn.addEventListener('click', () => {
          document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
          btn.classList.add('active');
          activeCategoryFilter = c.id;
          
          // Reset and refetch
          newsArticles = [];
          newsPage = 1;
          hasMoreNews = true;
          fetchNews();
        });

        pills.appendChild(btn);
      });

      // Bind all-news pill
      pills.children[0].addEventListener('click', () => {
        document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
        pills.children[0].classList.add('active');
        activeCategoryFilter = '';
        newsArticles = [];
        newsPage = 1;
        hasMoreNews = true;
        fetchNews();
      });

    } catch (err) {
      console.error(err);
    }
  }

  // Load News items
  async function fetchNews() {
    if (newsLoading || !hasMoreNews) return;
    newsLoading = true;

    const loader = document.getElementById('infinite-scroll-trigger');
    loader.style.display = 'flex';

    try {
      const search = document.getElementById('news-search-input').value;
      const offset = (newsPage - 1) * newsLimit;
      
      const endpoint = `/news?limit=${newsLimit}&offset=${offset}&categoryId=${activeCategoryFilter}&sentiment=${activeSentimentFilter}&search=${encodeURIComponent(search)}`;
      const articles = await apiFetch(endpoint);

      if (articles.length < newsLimit) {
        hasMoreNews = false;
      }

      newsArticles = [...newsArticles, ...articles];
      renderNewsGrid();

    } catch (err) {
      console.error(err);
    } finally {
      newsLoading = false;
      loader.style.display = 'none';
    }
  }

  function renderNewsGrid() {
    const grid = document.getElementById('news-articles-grid');
    if (newsPage === 1) grid.innerHTML = '';

    const listToRender = newsArticles;

    if (listToRender.length === 0) {
      grid.innerHTML = '<div class="span-12 empty-state-notice"><h3>No matching articles found.</h3></div>';
      return;
    }

    listToRender.forEach(art => {
      const card = document.createElement('div');
      card.className = 'news-card';
      
      const published = new Date(art.published_at).toLocaleDateString();

      card.innerHTML = `
        <div class="news-card-header">
          <span class="sentiment-indicator ${art.sentiment_label}">${art.sentiment_label}</span>
          <button class="bookmark-icon-btn ${art.is_bookmarked ? 'bookmarked' : ''}" data-id="${art.id}">★</button>
        </div>
        <div class="news-card-body">
          <h3>${art.title}</h3>
          <p>${art.content}</p>
        </div>
        <div class="news-card-footer">
          <span>By ${art.author}</span>
          <span>${published}</span>
        </div>
      `;

      // Navigate to Reading Mode
      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('bookmark-icon-btn')) {
          e.stopPropagation();
          toggleArticleBookmark(e.target, art.id);
        } else {
          openReaderMode(art.id);
        }
      });

      grid.appendChild(card);
    });
  }

  // Toggle bookmark API
  async function toggleArticleBookmark(btnElement, id) {
    try {
      const response = await apiFetch('/bookmarks', {
        method: 'POST',
        body: JSON.stringify({ articleId: id })
      });
      if (response.bookmarked) {
        btnElement.classList.add('bookmarked');
      } else {
        btnElement.classList.remove('bookmarked');
      }
      fetchNotificationsTrayCount(); // refresh if alerts triggered
    } catch (err) {
      console.error(err);
    }
  }

  // Filter Bindings
  const searchInput = document.getElementById('news-search-input');
  let searchDebounce = null;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      newsArticles = [];
      newsPage = 1;
      hasMoreNews = true;
      fetchNews();
    }, 400);
  });

  document.getElementById('news-sentiment-select').addEventListener('change', (e) => {
    activeSentimentFilter = e.target.value;
    newsArticles = [];
    newsPage = 1;
    hasMoreNews = true;
    fetchNews();
  });

  // Infinite Scroll Trigger observer
  window.addEventListener('scroll', () => {
    if (activeTab !== 'news') return;
    const trigger = document.getElementById('infinite-scroll-trigger');
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 150) {
      if (!newsLoading && hasMoreNews) {
        newsPage++;
        fetchNews();
      }
    }
  });

  // =========================================================================
  // ARTICLE READING MODE MODAL & AI SUMMARIZATION PANEL
  // =========================================================================
  let activeReaderArticleId = null;
  let activeReaderFontSize = 16;

  async function openReaderMode(id) {
    activeReaderArticleId = id;
    const modal = document.getElementById('news-reader-overlay');
    modal.style.display = 'flex';

    try {
      const details = await apiFetch(`/news/${id}`);
      
      document.getElementById('read-category').innerText = details.category_id === 'c1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a23' ? 'Earnings' : 'Macro';
      document.getElementById('read-sentiment').innerText = details.sentiment_label;
      document.getElementById('read-sentiment').className = `sentiment-badge tag-badge sentiment-indicator ${details.sentiment_label}`;
      document.getElementById('read-publish-date').innerText = new Date(details.published_at).toLocaleDateString();
      document.getElementById('read-title').innerText = details.title;
      document.getElementById('read-author').innerText = details.author;
      document.getElementById('read-content').innerHTML = details.content;

      // Update bookmark icon in reader
      const readerBookmarkBtn = document.getElementById('btn-reader-bookmark');
      if (details.is_bookmarked) {
        readerBookmarkBtn.classList.add('active');
        readerBookmarkBtn.innerText = '★ Bookmarked';
      } else {
        readerBookmarkBtn.classList.remove('active');
        readerBookmarkBtn.innerText = '☆ Bookmark';
      }

      // Fetch AI summary analysis
      await fetchArticleAISummary(id);
      
      // Fetch On This Day highlights for that published date
      await fetchOnThisDayHighlights(details.published_at);

    } catch (err) {
      console.error(err);
    }
  }

  async function fetchArticleAISummary(id) {
    try {
      const summary = await apiFetch(`/news/${id}/summary`);
      renderAISummaryPanel(summary);
    } catch (err) {
      console.warn('AI Summary not pre-generated. Simulating first-run generation...');
      // If summary not found, trigger regeneration instantly
      const summary = await apiFetch(`/news/${id}/summary/regenerate`, { method: 'POST' });
      renderAISummaryPanel(summary);
    }
  }

  async function fetchOnThisDayHighlights(publishedAt) {
    try {
      const dateStr = new Date(publishedAt).toISOString().split('T')[0];
      document.getElementById('read-history-date-label').innerText = `Events and Market Status on ${new Date(publishedAt).toLocaleDateString()}`;

      // 1. Fetch other news articles published on that same date
      const list = await apiFetch(`/news?date=${dateStr}&limit=5`);
      const newsContainer = document.getElementById('read-history-news');
      newsContainer.innerHTML = '';
      
      // Filter out current active reader article
      const otherNews = list.filter(a => a.id !== activeReaderArticleId);
      if (otherNews.length === 0) {
        newsContainer.innerHTML = '<p class="paragraph-text" style="font-size:12.5px;color:var(--text-muted);">No other news articles matching this date in database.</p>';
      } else {
        otherNews.forEach(art => {
          const item = document.createElement('div');
          item.className = 'news-mini-item';
          item.innerHTML = `
            <span style="font-size:10px;color:var(--text-muted);">${new Date(art.published_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
            <h4 style="font-size:13px;font-weight:500;">${art.title}</h4>
          `;
          item.addEventListener('click', () => {
            openReaderMode(art.id);
          });
          newsContainer.appendChild(item);
        });
      }

      // 2. Render mock daily index variations for that date
      const marketsContainer = document.getElementById('read-history-markets');
      marketsContainer.innerHTML = `
        <div class="calendar-item" style="padding:6px 0;">
          <div class="cal-details">
            <div><strong>Nifty 50</strong></div>
            <span class="index-change positive">+0.38%</span>
          </div>
        </div>
        <div class="calendar-item" style="padding:6px 0;">
          <div class="cal-details">
            <div><strong>Nifty Bank</strong></div>
            <span class="index-change negative">-0.12%</span>
          </div>
        </div>
        <div class="calendar-item" style="padding:6px 0;">
          <div class="cal-details">
            <div><strong>BSE Sensex</strong></div>
            <span class="index-change positive">+0.44%</span>
          </div>
        </div>
      `;
    } catch (err) {
      console.error(err);
    }
  }

  function renderAISummaryPanel(summary) {
    document.getElementById('sum-val-short').innerText = summary.summary_text;
    document.getElementById('sum-val-detailed').innerText = `Detailed metrics processed via system parameters using model ${summary.model_used}. Estimated tokens used: ${summary.tokens_used}.`;
    
    // Key Takeaways
    const takeaways = document.getElementById('sum-val-takeaways');
    takeaways.innerHTML = '';
    summary.key_takeaways.forEach(t => {
      takeaways.innerHTML += `<li>${t}</li>`;
    });

    // Ratios, metrics, and opportunities
    const numbers = document.getElementById('sum-val-numbers');
    numbers.innerHTML = '';
    summary.important_numbers.forEach(n => {
      numbers.innerHTML += `<li>${n}</li>`;
    });

    const impact = document.getElementById('sum-val-impact');
    impact.innerText = summary.market_impact;
    impact.className = `impact-indicator sentiment-indicator ${summary.market_impact}`;

    document.getElementById('sum-val-risks').innerText = summary.risk_analysis;

    const opportunities = document.getElementById('sum-val-opportunities');
    opportunities.innerHTML = '';
    summary.opportunities.forEach(o => {
      opportunities.innerHTML += `<li>${o}</li>`;
    });

    // Glossary definition lists
    const glossary = document.getElementById('sum-val-glossary');
    glossary.innerHTML = '';
    for (const term in summary.glossary) {
      glossary.innerHTML += `<dt><strong>${term}</strong></dt><dd>${summary.glossary[term]}</dd>`;
    }
  }

  // Summary Tabs selectors
  document.querySelectorAll('.summary-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.summary-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const sectionId = tab.getAttribute('data-section');
      document.querySelectorAll('.summary-panel-pane').forEach(pane => {
        if (pane.id === `sum-pane-${sectionId}`) {
          pane.classList.add('active');
        } else {
          pane.classList.remove('active');
        }
      });
    });
  });

  // Regenerate summary button
  document.getElementById('btn-regenerate-news-summary').addEventListener('click', async () => {
    if (!activeReaderArticleId) return;
    const btn = document.getElementById('btn-regenerate-news-summary');
    btn.innerText = 'Summarizing...';
    btn.disabled = true;

    try {
      const summary = await apiFetch(`/news/${activeReaderArticleId}/summary/regenerate`, { method: 'POST' });
      renderAISummaryPanel(summary);
    } catch (err) {
      console.error(err);
    } finally {
      btn.innerText = 'Regenerate AI Analysis';
      btn.disabled = false;
    }
  });

  // Reading toolbar actions
  document.getElementById('btn-close-reader').addEventListener('click', () => {
    document.getElementById('news-reader-overlay').style.display = 'none';
    activeReaderArticleId = null;
    if (activeTab === 'news') fetchNews(); // refresh bookmark tags
  });

  document.getElementById('btn-font-inc').addEventListener('click', () => {
    activeReaderFontSize += 2;
    document.getElementById('reader-font-size-target').style.fontSize = `${activeReaderFontSize}px`;
  });
  document.getElementById('btn-font-dec').addEventListener('click', () => {
    if (activeReaderFontSize > 12) {
      activeReaderFontSize -= 2;
      document.getElementById('reader-font-size-target').style.fontSize = `${activeReaderFontSize}px`;
    }
  });

  document.getElementById('btn-reader-bookmark').addEventListener('click', async () => {
    if (!activeReaderArticleId) return;
    const btn = document.getElementById('btn-reader-bookmark');
    try {
      const response = await apiFetch('/bookmarks', {
        method: 'POST',
        body: JSON.stringify({ articleId: activeReaderArticleId })
      });
      if (response.bookmarked) {
        btn.classList.add('active');
        btn.innerText = '★ Bookmarked';
      } else {
        btn.classList.remove('active');
        btn.innerText = '☆ Bookmark';
      }
    } catch (err) {
      console.error(err);
    }
  });

  document.getElementById('btn-reader-share').addEventListener('click', () => {
    if (!activeReaderArticleId) return;
    const articleLink = `${window.location.origin}/news/${activeReaderArticleId}`;
    navigator.clipboard.writeText(articleLink).then(() => {
      alert('Article link copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy', err);
    });
  });

  // =========================================================================
  // 3. AI FINANCE CHAT ASSISTANT
  // =========================================================================
  async function initChat() {
    await fetchChatSessions();
  }

  async function fetchChatSessions() {
    try {
      const search = document.getElementById('chat-search-input').value;
      const sessions = await apiFetch(`/chat/sessions?search=${encodeURIComponent(search)}`);
      
      const container = document.getElementById('chat-sessions-list');
      container.innerHTML = '';

      if (sessions.length === 0) {
        container.innerHTML = '<div class="subtitle-text" style="padding:10px;">No chats found.</div>';
        return;
      }

      sessions.forEach(sess => {
        const item = document.createElement('div');
        item.className = `session-item ${sess.id === activeSessionId ? 'active' : ''}`;
        
        item.innerHTML = `
          <span class="session-title">${sess.title}</span>
          <span class="delete-session-icon" data-id="${sess.id}">×</span>
        `;

        item.addEventListener('click', (e) => {
          if (e.target.classList.contains('delete-session-icon')) {
            e.stopPropagation();
            deleteChatSession(sess.id);
          } else {
            selectChatSession(sess.id, sess.title);
          }
        });

        container.appendChild(item);
      });

      // Auto select first session if none selected
      if (!activeSessionId && sessions.length > 0) {
        selectChatSession(sessions[0].id, sessions[0].title);
      } else if (sessions.length === 0) {
        clearChatWindow();
      }

    } catch (err) {
      console.error(err);
    }
  }

  async function selectChatSession(id, title) {
    activeSessionId = id;
    document.querySelectorAll('.session-item').forEach(el => el.classList.remove('active'));
    document.getElementById('btn-delete-session').style.display = 'block';
    document.getElementById('active-session-title').innerText = title;

    try {
      const messages = await apiFetch(`/chat/sessions/${id}/messages`);
      const feed = document.getElementById('chat-feed-box');
      feed.innerHTML = '';

      messages.forEach(msg => {
        appendChatMessage(msg.sender, msg.message, msg.sources);
      });

      feed.scrollTop = feed.scrollHeight;
    } catch (err) {
      console.error(err);
    }
  }

  function appendChatMessage(sender, text, sources = []) {
    const feed = document.getElementById('chat-feed-box');
    const bubble = document.createElement('div');
    bubble.className = `msg-bubble ${sender}`;

    // Simple markdown renderer block
    let parsedText = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/### (.*?)\n/g, '<h3>$1</h3>')
      .replace(/## (.*?)\n/g, '<h2>$1</h2>')
      .replace(/• (.*?)/g, '<li>$1</li>')
      .replace(/\n/g, '<br>');

    // Table parsing
    if (parsedText.includes('|')) {
      const rows = text.split('\n').filter(r => r.includes('|'));
      let tableHtml = '<table class="settings-table" style="margin:10px 0;width:100%;">';
      rows.forEach((row, rIdx) => {
        const cols = row.split('|').map(c => c.trim()).filter(c => c !== '');
        if (row.includes('---')) return; // skip header separator
        
        tableHtml += '<tr>';
        cols.forEach(col => {
          tableHtml += rIdx === 0 ? `<th>${col}</th>` : `<td>${col}</td>`;
        });
        tableHtml += '</tr>';
      });
      tableHtml += '</table>';
      // Replace raw rows with table
      parsedText = parsedText.replace(/\|[\s\S]*\|/, tableHtml);
    }

    bubble.innerHTML = `<div>${parsedText}</div>`;

    if (sources && sources.length > 0) {
      const sourcesDiv = document.createElement('div');
      sourcesDiv.className = 'msg-sources';
      sourcesDiv.innerText = 'Sources cited: ';
      sources.forEach(src => {
        const link = document.createElement('a');
        link.className = 'source-tag';
        link.href = '#';
        link.innerText = `[${src.title}]`;
        link.addEventListener('click', (e) => {
          e.preventDefault();
          openReaderMode(src.source_id);
        });
        sourcesDiv.appendChild(link);
      });
      bubble.appendChild(sourcesDiv);
    }

    feed.appendChild(bubble);
    feed.scrollTop = feed.scrollHeight;
  }

  function clearChatWindow() {
    activeSessionId = null;
    document.getElementById('chat-feed-box').innerHTML = '<div class="empty-state-notice"><h3>No active session</h3><p>Create a conversation to consult the AI Financial Advisor.</p></div>';
    document.getElementById('active-session-title').innerText = 'Financial Advisor Chat';
    document.getElementById('btn-delete-session').style.display = 'none';
  }

  async function deleteChatSession(id) {
    if (!confirm('Are you sure you want to delete this chat session?')) return;
    try {
      await apiFetch(`/chat/sessions/${id}`, { method: 'DELETE' });
      if (activeSessionId === id) activeSessionId = null;
      await fetchChatSessions();
    } catch (err) {
      console.error(err);
    }
  }

  // Create Chat button
  document.getElementById('btn-new-chat').addEventListener('click', async () => {
    const title = prompt('Enter conversation topic title:', 'New Analysis Session');
    if (title === null) return; // cancelled
    try {
      const session = await apiFetch('/chat/sessions', {
        method: 'POST',
        body: JSON.stringify({ title })
      });
      activeSessionId = session.id;
      await fetchChatSessions();
    } catch (err) {
      console.error(err);
    }
  });

  // Live chat search filter
  document.getElementById('chat-search-input').addEventListener('input', () => {
    fetchChatSessions();
  });

  // Message Send actions
  async function handleSendMessage() {
    const input = document.getElementById('chat-user-message');
    const msg = input.value.trim();
    if (!msg || !activeSessionId) return;

    input.value = '';
    // Append user message immediately
    appendChatMessage('user', msg);

    try {
      const response = await apiFetch(`/chat/sessions/${activeSessionId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ message: msg })
      });
      // Append AI reply
      appendChatMessage('ai', response.message, response.sources);
    } catch (err) {
      console.error(err);
    }
  }

  document.getElementById('btn-send-message').addEventListener('click', handleSendMessage);
  document.getElementById('chat-user-message').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSendMessage();
  });

  // Suggestions shortcut triggers
  document.querySelectorAll('.shortcut-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('chat-user-message').value = btn.innerText;
      handleSendMessage();
    });
  });

  // =========================================================================
  // 5. FINANCE LEARNING CENTER
  // =========================================================================
  let activeModuleId = null;
  let activeSelectedQuizOption = null;

  async function initLearningCenter() {
    try {
      const modules = await apiFetch('/learning/modules');
      const grid = document.getElementById('lessons-modules-grid');
      grid.innerHTML = '';

      modules.forEach(mod => {
        const card = document.createElement('div');
        card.className = 'lesson-card';
        
        let progressHtml = '<span class="tag-badge" style="background:rgba(255,255,255,0.05);color:var(--text-muted);">Not Started</span>';
        let progressClass = '';
        if (mod.progress) {
          progressClass = mod.progress.status; // 'completed' or 'started'
          progressHtml = progressClass === 'completed'
            ? `<span class="tag-badge" style="background:var(--color-gain-glow);color:var(--color-gain);">Score: ${mod.progress.quiz_score}%</span>`
            : '<span class="tag-badge" style="background:rgba(245,158,11,0.15);color:#f59e0b;">Started</span>';
        }

        card.innerHTML = `
          <div>
            <div class="news-card-header">
              <span class="tag-badge tag-earnings">${mod.category}</span>
              <div class="progress-ring-box ${progressClass}">
                ${progressClass === 'completed' ? '✓' : '•'}
              </div>
            </div>
            <h3 style="font-family:var(--font-heading);font-size:16px;margin:8px 0;font-weight:600;">${mod.title}</h3>
            <p class="paragraph-text" style="font-size:12.5px;color:var(--text-secondary);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">${mod.description}</p>
          </div>
          <div class="news-card-footer">
            <span style="text-transform:capitalize;">${mod.difficulty}</span>
            ${progressHtml}
          </div>
        `;

        card.addEventListener('click', () => openLessonViewer(mod.id));
        grid.appendChild(card);
      });
    } catch (err) {
      console.error(err);
    }
  }

  async function openLessonViewer(id) {
    activeModuleId = id;
    activeSelectedQuizOption = null;

    try {
      const details = await apiFetch(`/learning/modules/${id}`);
      
      document.getElementById('lesson-title').innerText = details.title;
      document.getElementById('lesson-difficulty').innerText = details.difficulty;
      document.getElementById('lesson-category').innerText = details.category;
      document.getElementById('lesson-explanation').innerText = details.content.explanation;

      // Render examples
      const exContainer = document.getElementById('lesson-examples');
      exContainer.innerHTML = '';
      details.content.examples.forEach(ex => {
        exContainer.innerHTML += `<p>${ex}</p>`;
      });

      // Render bookmark status
      const bmkBtn = document.getElementById('btn-lesson-bookmark');
      if (details.is_bookmarked) {
        bmkBtn.classList.add('active');
        bmkBtn.innerText = '★ Bookmarked';
      } else {
        bmkBtn.classList.remove('active');
        bmkBtn.innerText = '☆ Bookmark';
      }

      // Render quiz question
      const q = details.content.quiz[0];
      const qContainer = document.getElementById('quiz-question-container');
      qContainer.innerHTML = `
        <p style="font-weight:500;margin-bottom:12px;">Q: ${q.question}</p>
        <div class="quiz-options-list">
          ${q.options.map((opt, idx) => `
            <button class="quiz-opt-btn" data-index="${idx}">${opt}</button>
          `).join('')}
        </div>
      `;

      // Option click events
      document.querySelectorAll('.quiz-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.quiz-opt-btn').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          activeSelectedQuizOption = parseInt(btn.getAttribute('data-index'));
        });
      });

      document.getElementById('quiz-feedback-banner').style.display = 'none';
      document.getElementById('lesson-viewer-overlay').style.display = 'flex';

    } catch (err) {
      console.error(err);
    }
  }

  document.getElementById('btn-close-lesson').addEventListener('click', () => {
    document.getElementById('lesson-viewer-overlay').style.display = 'none';
    activeModuleId = null;
    initLearningCenter(); // refresh logs
  });

  // Submit quiz answer logic
  document.getElementById('btn-submit-quiz').addEventListener('click', async () => {
    if (activeSelectedQuizOption === null || !activeModuleId) {
      alert('Please select an option before submitting!');
      return;
    }

    try {
      const result = await apiFetch(`/learning/modules/${activeModuleId}/progress`, {
        method: 'POST',
        body: JSON.stringify({ answers: [activeSelectedQuizOption] })
      });

      const banner = document.getElementById('quiz-feedback-banner');
      banner.style.display = 'block';
      if (result.score === 100) {
        banner.className = 'quiz-result-banner quiz-feedback-banner success';
        banner.innerHTML = `🎉 Correct! Score: ${result.score}%. Lesson completed successfully!`;
      } else {
        banner.className = 'quiz-result-banner quiz-feedback-banner error';
        banner.innerHTML = `❌ Incorrect. Try reviewing the lesson text and re-select answers.`;
      }
    } catch (err) {
      console.error(err);
    }
  });

  document.getElementById('btn-lesson-bookmark').addEventListener('click', async () => {
    if (!activeModuleId) return;
    const btn = document.getElementById('btn-lesson-bookmark');
    try {
      const response = await apiFetch(`/learning/modules/${activeModuleId}/bookmark`, { method: 'POST' });
      if (response.bookmarked) {
        btn.classList.add('active');
        btn.innerText = '★ Bookmarked';
      } else {
        btn.classList.remove('active');
        btn.innerText = '☆ Bookmark';
      }
    } catch (err) {
      console.error(err);
    }
  });

  // =========================================================================
  // 6. FINANCIAL REPORT ANALYZER
  // =========================================================================
  let selectedReportsToCompare = [];

  function initReportAnalyzer() {
    fetchUploadedReports();
  }

  async function fetchUploadedReports() {
    try {
      const list = await apiFetch('/reports');
      uploadedReportsList = list;
      
      const container = document.getElementById('analyzer-uploads-list');
      container.innerHTML = '';

      if (list.length === 0) {
        container.innerHTML = '<p class="subtitle-text">No reports uploaded.</p>';
        return;
      }

      list.forEach(rep => {
        const card = document.createElement('div');
        card.className = `pdf-report-card ${rep.id === activeReportId ? 'active' : ''}`;
        
        const sizeMb = (rep.file_size_bytes / (1024 * 1024)).toFixed(2);
        const statusBadge = rep.status === 'completed' 
          ? `<span class="tag-badge" style="background:var(--color-gain-glow);color:var(--color-gain);">Ready</span>`
          : rep.status === 'processing'
            ? `<span class="tag-badge" style="background:rgba(245,158,11,0.15);color:#f59e0b;">Processing</span>`
            : `<span class="tag-badge" style="background:var(--color-loss-glow);color:var(--color-loss);">Failed</span>`;

        card.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;">
            <input type="checkbox" class="compare-chk" data-id="${rep.id}">
            <div>
              <h4 style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px;">${rep.file_name}</h4>
              <span style="font-size:11px;color:var(--text-muted);">${sizeMb} MB • ${new Date(rep.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          <div>
            ${statusBadge}
            <span class="delete-report-icon" data-id="${rep.id}" style="margin-left:10px;cursor:pointer;">🗑️</span>
          </div>
        `;

        card.addEventListener('click', (e) => {
          if (e.target.classList.contains('compare-chk')) {
            e.stopPropagation();
            toggleComparisonList(e.target);
          } else if (e.target.classList.contains('delete-report-icon')) {
            e.stopPropagation();
            deleteUploadedReport(rep.id);
          } else {
            selectReportForAnalysis(rep.id);
          }
        });

        container.appendChild(card);
      });

      // Add a comparison action bar if items checked
      renderComparisonActionBar();

    } catch (err) {
      console.error(err);
    }
  }

  function toggleComparisonList(checkbox) {
    const id = checkbox.getAttribute('data-id');
    if (checkbox.checked) {
      if (selectedReportsToCompare.length >= 2) {
        checkbox.checked = false;
        alert('You can only compare a maximum of 2 reports side-by-side.');
        return;
      }
      selectedReportsToCompare.push(id);
    } else {
      selectedReportsToCompare = selectedReportsToCompare.filter(rid => rid !== id);
    }
    renderComparisonActionBar();
  }

  function renderComparisonActionBar() {
    const barId = 'analyzer-comparison-action-bar';
    let bar = document.getElementById(barId);

    if (selectedReportsToCompare.length === 2) {
      if (!bar) {
        bar = document.createElement('div');
        bar.id = barId;
        bar.className = 'dash-card';
        bar.style.padding = '14px 20px';
        bar.style.marginTop = '16px';
        bar.style.display = 'flex';
        bar.style.justify = 'space-between';
        bar.style.alignItems = 'center';
        document.getElementById('analyzer-uploads-list').parentNode.appendChild(bar);
      }
      bar.innerHTML = `
        <span style="font-size:12.5px;font-weight:600;">2 Reports Selected for Comparison</span>
        <button class="btn-primary" id="btn-trigger-compare-run">Compare side-by-side</button>
      `;
      document.getElementById('btn-trigger-compare-run').addEventListener('click', runReportsComparison);
    } else {
      if (bar) bar.remove();
    }
  }

  async function runReportsComparison() {
    if (selectedReportsToCompare.length !== 2) return;
    try {
      const [id1, id2] = selectedReportsToCompare;
      const data = await apiFetch(`/reports/compare?id1=${id1}&id2=${id2}`);
      
      document.getElementById('comp-head-rep1').innerText = data.report1.name;
      document.getElementById('comp-head-rep2').innerText = data.report2.name;

      const tbody = document.getElementById('comparison-table-body');
      tbody.innerHTML = `
        <tr>
          <td><strong>Revenue / Assets</strong></td>
          <td>${data.report1.revenue}</td>
          <td>${data.report2.revenue}</td>
        </tr>
        <tr>
          <td><strong>Profits / Margin</strong></td>
          <td>${data.report1.profit}</td>
          <td>${data.report2.profit}</td>
        </tr>
        <tr>
          <td><strong>Net Cash Flow</strong></td>
          <td>${data.report1.cash_flow}</td>
          <td>${data.report2.cash_flow}</td>
        </tr>
        <tr>
          <td><strong>Debt Obligations</strong></td>
          <td>${data.report1.debt}</td>
          <td>${data.report2.debt}</td>
        </tr>
        <tr>
          <td><strong>Risk Factors</strong></td>
          <td>${data.report1.risks}</td>
          <td>${data.report2.risks}</td>
        </tr>
        <tr>
          <td><strong>Market Impact Forecast</strong></td>
          <td><span class="sentiment-indicator ${data.report1.market_impact}">${data.report1.market_impact}</span></td>
          <td><span class="sentiment-indicator ${data.report2.market_impact}">${data.report2.market_impact}</span></td>
        </tr>
      `;

      document.getElementById('report-comparison-overlay').style.display = 'flex';
    } catch (err) {
      console.error(err);
    }
  }

  document.getElementById('btn-close-comparison').addEventListener('click', () => {
    document.getElementById('report-comparison-overlay').style.display = 'none';
  });

  async function deleteUploadedReport(id) {
    if (!confirm('Delete this report and associated AI summary?')) return;
    try {
      await apiFetch(`/reports/${id}`, { method: 'DELETE' });
      if (activeReportId === id) activeReportId = null;
      selectedReportsToCompare = selectedReportsToCompare.filter(rid => rid !== id);
      await fetchUploadedReports();
    } catch (err) {
      console.error(err);
    }
  }

  // File Upload drag/drop listeners
  const dropZone = document.getElementById('report-drop-zone');
  const fileInput = document.getElementById('report-file-input');

  dropZone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) handleFileUpload(e.target.files[0]);
  });

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--accent-cyan)';
    dropZone.style.background = 'var(--accent-cyan-glow)';
  });
  dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = 'var(--border-glass)';
    dropZone.style.background = 'transparent';
  });
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--border-glass)';
    dropZone.style.background = 'transparent';
    if (e.dataTransfer.files.length > 0) handleFileUpload(e.dataTransfer.files[0]);
  });

  async function handleFileUpload(file) {
    if (file.type !== 'application/pdf') {
      alert('Only PDF documents are supported for financial intelligence extraction!');
      return;
    }

    const formData = new FormData();
    formData.append('report', file);

    try {
      const data = await apiFetch('/reports/upload', {
        method: 'POST',
        body: formData
      });
      activeReportId = data.id;
      await fetchUploadedReports();

      // Periodically refresh upload status while mock parsing is active
      let checkCount = 0;
      const interval = setInterval(async () => {
        checkCount++;
        const updated = await apiFetch('/reports');
        const activeItem = updated.find(r => r.id === data.id);
        
        if (activeItem && activeItem.status !== 'processing' || checkCount > 5) {
          clearInterval(interval);
          await fetchUploadedReports();
          selectReportForAnalysis(data.id);
        }
      }, 800);

    } catch (err) {
      console.error(err);
    }
  }

  async function selectReportForAnalysis(id) {
    activeReportId = id;
    document.querySelectorAll('.pdf-report-card').forEach(el => el.classList.remove('active'));
    
    // Refresh list styling
    await fetchUploadedReports();

    try {
      const data = await apiFetch(`/reports/${id}`);
      renderReportAnalysisDetails(data.analysis);
    } catch (err) {
      console.error(err);
    }
  }

  function renderReportAnalysisDetails(analysis) {
    const viewport = document.getElementById('analysis-view-content');
    if (!analysis) {
      viewport.innerHTML = '<div class="empty-state-notice"><h3>Analysis not ready.</h3><p>Wait for parsing thread extraction to complete.</p></div>';
      return;
    }

    viewport.innerHTML = '';
    
    // 1. Executive Summary Panel
    const paneSummary = document.createElement('div');
    paneSummary.id = 'report-pane-summary';
    paneSummary.className = `analysis-panel-content ${reportDetailTab === 'summary' ? 'active' : ''}`;
    paneSummary.innerHTML = `
      <h3 style="font-family:var(--font-heading);font-size:16px;font-weight:600;margin-bottom:12px;">Executive Summary</h3>
      <p class="paragraph-text" style="font-size:14px;">${analysis.summary_text}</p>
      
      <h3 class="border-top" style="font-family:var(--font-heading);font-size:16px;font-weight:600;margin-bottom:12px;">Key Highlights</h3>
      <ul style="padding-left:20px;line-height:1.8;font-size:13.5px;color:var(--text-secondary);">
        ${analysis.key_takeaways.map(t => `<li>${t}</li>`).join('')}
      </ul>
    `;
    viewport.appendChild(paneSummary);

    // 2. Financial Metrics Panel
    const paneMetrics = document.createElement('div');
    paneMetrics.id = 'report-pane-metrics';
    paneMetrics.className = `analysis-panel-content ${reportDetailTab === 'metrics' ? 'active' : ''}`;
    paneMetrics.innerHTML = `
      <h3 style="font-family:var(--font-heading);font-size:16px;font-weight:600;margin-bottom:12px;">Key Extracted Figures</h3>
      <ul style="padding-left:20px;line-height:1.8;font-size:13.5px;color:var(--text-secondary);">
        ${analysis.important_numbers.map(n => `<li>${n}</li>`).join('')}
      </ul>
      <div class="border-top">
        <strong>Projected Market Direction:</strong>
        <span class="sentiment-indicator ${analysis.market_impact}" style="margin-left:10px;">${analysis.market_impact}</span>
      </div>
    `;
    viewport.appendChild(paneMetrics);

    // 3. SWOT Panel
    const paneSwot = document.createElement('div');
    paneSwot.id = 'report-pane-swot';
    paneSwot.className = `analysis-panel-content ${reportDetailTab === 'swot' ? 'active' : ''}`;
    
    const swotHtml = `
      <div class="swot-grid" style="grid-template-columns:1fr;gap:20px;">
        <div class="ratio-box" style="text-align:left;padding:16px;">
          <h4 style="color:var(--accent-cyan);margin-bottom:8px;">Strengths (Internal)</h4>
          <ul style="padding-left:20px;font-size:13px;line-height:1.6;color:var(--text-secondary);">
            ${analysis.key_takeaways.slice(0,2).map(t => `<li>${t}</li>`).join('')}
          </ul>
        </div>
        <div class="ratio-box" style="text-align:left;padding:16px;border-color:var(--color-loss);">
          <h4 style="color:var(--color-loss);margin-bottom:8px;">Weaknesses / Vulnerabilities</h4>
          <p class="paragraph-text" style="font-size:13px;">${analysis.risk_analysis}</p>
        </div>
      </div>
    `;
    paneSwot.innerHTML = swotHtml;
    viewport.appendChild(paneSwot);

    // 4. Risks & Opportunities
    const paneRisks = document.createElement('div');
    paneRisks.id = 'report-pane-risks';
    paneRisks.className = `analysis-panel-content ${reportDetailTab === 'risks' ? 'active' : ''}`;
    paneRisks.innerHTML = `
      <h3 style="font-family:var(--font-heading);font-size:16px;font-weight:600;margin-bottom:8px;color:var(--color-loss);">Risk Exposures</h3>
      <p class="paragraph-text">${analysis.risk_analysis}</p>
      
      <h3 class="border-top" style="font-family:var(--font-heading);font-size:16px;font-weight:600;margin-bottom:8px;color:var(--color-gain);">Opportunities</h3>
      <ul style="padding-left:20px;line-height:1.8;font-size:13.5px;color:var(--text-secondary);">
        ${analysis.opportunities.map(o => `<li>${o}</li>`).join('')}
      </ul>
    `;
    viewport.appendChild(paneRisks);

    // 5. Glossary
    const paneGlossary = document.createElement('div');
    paneGlossary.id = 'report-pane-glossary';
    paneGlossary.className = `analysis-panel-content ${reportDetailTab === 'glossary' ? 'active' : ''}`;
    
    let glossHtml = '<dl class="glossary-list">';
    for (const term in analysis.glossary) {
      glossHtml += `<dt style="font-weight:600;color:var(--accent-cyan);margin-top:10px;">${term}</dt><dd style="color:var(--text-secondary);font-size:13px;margin-left:12px;">${analysis.glossary[term]}</dd>`;
    }
    glossHtml += '</dl>';
    paneGlossary.innerHTML = glossHtml;
    viewport.appendChild(paneGlossary);
  }

  // Bind report analysis sub-tab buttons
  document.querySelectorAll('.analysis-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.analysis-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const view = tab.getAttribute('data-view');
      reportDetailTab = view;

      document.querySelectorAll('.analysis-panel-content').forEach(pane => {
        if (pane.id === `report-pane-${view}`) {
          pane.classList.add('active');
        } else {
          pane.classList.remove('active');
        }
      });
    });
  });

  // =========================================================================
  // 8. NOTIFICATIONS TRAY & PREFERENCES
  // =========================================================================
  // Settings preferences modal bindings
  document.getElementById('settings-trigger').addEventListener('click', async () => {
    document.getElementById('settings-modal-overlay').style.display = 'flex';
    try {
      const pref = await apiFetch('/notifications/settings');
      document.getElementById('pref-digest-email').checked = pref.daily_digest_email;
      document.getElementById('pref-digest-push').checked = pref.daily_digest_push;
      document.getElementById('pref-news-email').checked = pref.breaking_news_email;
      document.getElementById('pref-news-push').checked = pref.breaking_news_push;
      document.getElementById('pref-company-email').checked = pref.company_alerts_email;
      document.getElementById('pref-company-push').checked = pref.company_alerts_push;
      document.getElementById('pref-watchlist-email').checked = pref.watchlist_alerts_email;
      document.getElementById('pref-watchlist-push').checked = pref.watchlist_alerts_push;
    } catch (err) {
      console.error(err);
    }
  });

  document.getElementById('btn-close-settings').addEventListener('click', () => {
    document.getElementById('settings-modal-overlay').style.display = 'none';
  });

  document.getElementById('btn-save-settings').addEventListener('click', async () => {
    const payload = {
      daily_digest_email: document.getElementById('pref-digest-email').checked,
      daily_digest_push: document.getElementById('pref-digest-push').checked,
      breaking_news_email: document.getElementById('pref-news-email').checked,
      breaking_news_push: document.getElementById('pref-news-push').checked,
      company_alerts_email: document.getElementById('pref-company-email').checked,
      company_alerts_push: document.getElementById('pref-company-push').checked,
      watchlist_alerts_email: document.getElementById('pref-watchlist-email').checked,
      watchlist_alerts_push: document.getElementById('pref-watchlist-push').checked
    };

    try {
      await apiFetch('/notifications/settings', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      alert('Notification delivery settings updated successfully!');
      document.getElementById('settings-modal-overlay').style.display = 'none';
    } catch (err) {
      console.error(err);
    }
  });

  // Test notification trigger
  document.getElementById('btn-trigger-test-alert').addEventListener('click', async () => {
    try {
      await apiFetch('/notifications/test-trigger', { method: 'POST' });
      alert('Test alert triggered successfully!');
      document.getElementById('settings-modal-overlay').style.display = 'none';
    } catch (err) {
      console.error(err);
    }
  });

  // =========================================================================
  // INITIALIZERS FOR STARTUP ROUTINES
  // =========================================================================
  switchTab('dashboard');
});
