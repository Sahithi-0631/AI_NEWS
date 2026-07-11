// Central In-Memory Database representing a stateful local copy of schema tables.
// Seeded with identical default entities matching schema.sql UUIDs.

const mockUsers = [
  { id: 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', email: 'investor.pro@example.com', password_hash: '$2b$12$LhO2n7V0nswH95aFexx3.ed0cSwK6Q3Jms5rL7d2nZ4L1v9U7h16O', first_name: 'Sarah', last_name: 'Connor', role: 'premium', is_active: true, created_at: new Date() },
  { id: 'a37e8d72-fcfa-45b7-8dbf-c0c53ad8d7a2', email: 'retail.user@example.com', password_hash: '$2b$12$KkQ2n7V0nswH95aFexx3.ed0cSwK6Q3Jms5rL7d2nZ4L1v9U7h17P', first_name: 'John', last_name: 'Doe', role: 'user', is_active: true, created_at: new Date() },
  { id: '900e8d72-fcfa-45b7-8dbf-c0c53ad8d7a9', email: 'admin@ai-platform.com', password_hash: '$2b$12$KkQ2n7V0nswH95aFexx3.ed0cSwK6Q3Jms5rL7d2nZ4L1v9U7h17P', first_name: 'System', last_name: 'Administrator', role: 'admin', is_active: true, created_at: new Date() }
];

const mockPreferences = [
  { user_id: 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', theme: 'dark', notifications_enabled: true, weekly_report_enabled: true, risk_tolerance: 'aggressive', investment_goals: ['Retirement', 'High Growth', 'AI Startups'] },
  { user_id: 'a37e8d72-fcfa-45b7-8dbf-c0c53ad8d7a2', theme: 'light', notifications_enabled: false, weekly_report_enabled: true, risk_tolerance: 'moderate', investment_goals: ['Dividend Yield', 'Wealth Preservation'] },
  { user_id: '900e8d72-fcfa-45b7-8dbf-c0c53ad8d7a9', theme: 'dark', notifications_enabled: true, weekly_report_enabled: true, risk_tolerance: 'conservative', investment_goals: ['System Integrity'] }
];

const mockCategories = [
  { id: 'c1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a23', name: 'Earnings Release', slug: 'earnings-releases', description: 'Updates on corporate quarterly earnings reports.' },
  { id: 'c2a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a24', name: 'Macroeconomics', slug: 'macroeconomics', description: 'Global monetary policy updates, inflation reports, and interest rates.' },
  { id: 'c3a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a25', name: 'Stock Market', slug: 'stock-market', description: 'Daily technical analysis, indices movements, and financial commentary.' },
  { id: 'c4a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a26', name: 'Regulations', slug: 'regulations', description: 'SEBI and RBI regulatory circulars, directives, and guidelines.' }
];

const mockCompanies = [
  {
    id: 'e1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b01',
    ticker: 'NVDA',
    name: 'NVIDIA Corporation',
    sector: 'Technology',
    industry: 'Semiconductors',
    description: 'NVIDIA Corporation designs graphics processing units (GPUs) and AI hardware components.',
    logo_url: '/assets/nvda.png',
    CEO: 'Jensen Huang',
    financials: { market_cap: '$2.98 Trillion', revenue: '$60.9 Billion', profit: '$29.7 Billion' },
    ratios: { pe: 72.4, pb: 48.2, debt_equity: 0.18, roe: 64.2 },
    quarterly_results: [
      { quarter: 'Q3 2025', revenue: 18120, net_income: 9243 },
      { quarter: 'Q4 2025', revenue: 22103, net_income: 12285 },
      { quarter: 'Q1 2026', revenue: 26044, net_income: 14881 },
      { quarter: 'Q2 2026', revenue: 30040, net_income: 16590 }
    ]
  },
  {
    id: 'e2d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b02',
    ticker: 'AAPL',
    name: 'Apple Inc.',
    sector: 'Technology',
    industry: 'Consumer Electronics',
    description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, and services.',
    logo_url: '/assets/aapl.png',
    CEO: 'Tim Cook',
    financials: { market_cap: '$3.24 Trillion', revenue: '$385.7 Billion', profit: '$96.9 Billion' },
    ratios: { pe: 29.8, pb: 32.1, debt_equity: 1.45, roe: 154.3 },
    quarterly_results: [
      { quarter: 'Q3 2025', revenue: 81800, net_income: 19880 },
      { quarter: 'Q4 2025', revenue: 89500, net_income: 22960 },
      { quarter: 'Q1 2026', revenue: 119580, net_income: 33920 },
      { quarter: 'Q2 2026', revenue: 90750, net_income: 23640 }
    ]
  },
  {
    id: 'e3d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b03',
    ticker: 'RELIANCE',
    name: 'Reliance Industries Limited',
    sector: 'Energy',
    industry: 'Oil & Gas / Telecom',
    description: 'Reliance Industries is an Indian conglomerate engaged in energy, petrochemicals, retail, and digital services.',
    logo_url: '/assets/reliance.png',
    CEO: 'Mukesh Ambani',
    financials: { market_cap: '₹20.1 Lakh Crore', revenue: '₹9.4 Lakh Crore', profit: '₹69,621 Crore' },
    ratios: { pe: 27.5, pb: 2.1, debt_equity: 0.38, roe: 9.8 },
    quarterly_results: [
      { quarter: 'Q3 2025', revenue: 225020, net_income: 17260 },
      { quarter: 'Q4 2025', revenue: 235480, net_income: 18950 },
      { quarter: 'Q1 2026', revenue: 240890, net_income: 19500 },
      { quarter: 'Q2 2026', revenue: 248000, net_income: 20120 }
    ]
  }
];

const mockArticles = [
  {
    id: 'f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11',
    category_id: 'c1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a23',
    title: 'NVIDIA Blowout Quarter Beats Estimates',
    content: 'NVIDIA reported record revenues driven entirely by hyper-scaler GPU purchases. Data center growth expanded to 74% margins as AI chip demands outpace supply chains through 2027. Earnings per share grew 400% year over year.',
    source_url: 'https://finance.yahoo.com/news/nvda-q2-earnings',
    author: 'Alex Miller',
    published_at: new Date('2026-07-04T16:00:00Z'),
    sentiment_score: 0.85,
    sentiment_label: 'positive'
  },
  {
    id: 'f2d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b12',
    category_id: 'c2a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a24',
    title: 'Inflation Drops to 2.1% In June Match',
    content: 'The Federal Reserve signals potential interest rate cuts following the publication of positive consumer price index metrics. Economists suggest the rate cut cycle will begin in September to stimulate housing markets.',
    source_url: 'https://bloomberg.com/inflation-news',
    author: 'Jane Smith',
    published_at: new Date('2026-07-05T09:30:00Z'),
    sentiment_score: 0.45,
    sentiment_label: 'positive'
  },
  {
    id: 'f3d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b13',
    category_id: 'c4a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a26',
    title: 'RBI Keeps Repo Rate Unchanged at 6.5%',
    content: 'The Monetary Policy Committee (MPC) of the Reserve Bank of India has decided to keep the policy Repo Rate unchanged at 6.5% for the eighth consecutive session. RBI Governor Shaktikanta Das stated that the focus remains on aligning inflation to the 4% target.',
    source_url: 'https://rbi.org.in/repo-rate-decision',
    author: 'Rajesh Sharma',
    published_at: new Date('2026-07-05T05:00:00Z'),
    sentiment_score: 0.10,
    sentiment_label: 'neutral'
  },
  {
    id: 'f4d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b14',
    category_id: 'c4a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a26',
    title: 'SEBI Clarifies Mutual Fund Categorization Guidelines',
    content: 'The Securities and Exchange Board of India (SEBI) has released a new circular defining rules for mid-cap and small-cap assets distributions inside mutual funds. The purpose is to protect retail investors from liquidity bottlenecks in micro-cap equities.',
    source_url: 'https://sebi.gov.in/circulars/mutual-funds',
    author: 'Priya Iyer',
    published_at: new Date('2026-07-04T10:00:00Z'),
    sentiment_score: 0.20,
    sentiment_label: 'neutral'
  }
];

const mockArticleCompanies = [
  { article_id: 'f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11', company_id: 'e1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b01' }
];

const mockBookmarks = [
  { id: 'b37e8d72-fcfa-45b7-8dbf-c0c53ad8d7c1', user_id: 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', article_id: 'f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11', report_id: null }
];

const mockWatchlists = [
  { id: 'd1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a31', user_id: 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', name: 'High-Growth Tech', description: 'Stocks aligned with aggressive AI exposure strategy.' }
];

const mockWatchlistCompanies = [
  { watchlist_id: 'd1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a31', company_id: 'e1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b01', notes: 'Buy under $130 per share.', alerts_enabled: true, added_at: new Date() },
  { watchlist_id: 'd1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a31', company_id: 'e2d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b02', notes: 'Long term accumulation.', alerts_enabled: false, added_at: new Date() }
];

const mockWatchlistHistory = [
  { id: 'w1', watchlist_id: 'd1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a31', action_type: 'add', description: 'Added NVDA to High-Growth Tech Watchlist', created_at: new Date(Date.now() - 3600000) },
  { id: 'w2', watchlist_id: 'd1a8d9a2-5b9c-4f7f-8d2b-6c4d7e8f1a31', action_type: 'add', description: 'Added AAPL to High-Growth Tech Watchlist', created_at: new Date() }
];

const mockUploadedReports = [
  { id: 'b1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b51', user_id: 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', file_name: 'q2_portfolio_audit.pdf', file_url: '/uploads/q2_portfolio_audit.pdf', file_size_bytes: 2451090, mime_type: 'application/pdf', status: 'completed', extracted_text: 'Total Asset Base: $1,240,000. Underweight allocation in defensive consumer goods...', created_at: new Date() }
];

const mockAISummaries = [
  {
    id: 'a1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b41',
    article_id: 'f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11',
    report_id: null,
    summary_text: 'NVIDIA outperformed fiscal projections, showing massive data center division revenues.',
    key_takeaways: ['Revenue surged 206% YoY', 'AI GPU orders remain backlogged through 2027', 'Gross margins expanded to 74%'],
    risk_analysis: 'Supply chain constraints represent the main downside risk for future growth cycles.',
    opportunities: ['Expansion into autonomous vehicle computing solutions', 'Sovereign cloud compute expansions globally'],
    important_numbers: ['Gross Margins: 74%', 'YoY Revenue: +206%', 'Supply Backlog: Through 2027'],
    market_impact: 'bullish',
    glossary: { 'GPUs': 'Graphics Processing Units specialized for parallel mathematical operations.', 'Hyper-scalers': 'Massive data center cloud operators like Amazon, Microsoft, and Google.' },
    model_used: 'gemini-1.5-pro',
    tokens_used: 1240
  },
  {
    id: 'a2d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b42',
    article_id: null,
    report_id: 'b1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b51',
    summary_text: 'The portfolio audit suggests re-balancing underweight sectors toward liquid components.',
    key_takeaways: ['Net Asset Value totals $1.24 Million', 'Cash balances exceed 12% allocation', 'Tech allocations represent 54% weight'],
    risk_analysis: 'Over-concentration in technical high-beta equities.',
    opportunities: ['Allocate excess cash into emerging small-caps', 'Add defensive consumer hedges'],
    important_numbers: ['Total assets: $1,240,000', 'Cash allocation: 12%', 'Tech allocation: 54%'],
    market_impact: 'neutral',
    glossary: { 'High-Beta': 'High volatility stocks responding sharply to general market moves.', 'Defensive consumer': 'Consumer staple stock lines showing flat demand curves.' },
    model_used: 'gemini-1.5-pro',
    tokens_used: 1560
  }
];

const mockNotifications = [
  { id: 'n1', user_id: 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', title: 'NVDA Crossed $130 Target', message: 'NVIDIA stock price crossed target point. Alerts triggered according to watchlist notes.', type: 'alert', is_read: false, link_url: '/companies/ticker/NVDA', created_at: new Date() },
  { id: 'n2', user_id: 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', title: 'Daily Finance Digest Available', message: 'Read the parsed AI financial summary of macro headlines from morning trading.', type: 'summary', is_read: true, link_url: '/news', created_at: new Date(Date.now() - 86400000) }
];

const mockChatSessions = [
  { id: '51d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b61', user_id: 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', title: 'NVIDIA Outlook Query', created_at: new Date(Date.now() - 3600000), updated_at: new Date() }
];

const mockChatMessages = [
  { id: 'm1', session_id: '51d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b61', sender: 'user', message: 'What is the risk consensus on NVIDIA based on their latest reporting?', sources: [], created_at: new Date(Date.now() - 3600000) },
  { id: 'm2', session_id: '51d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b61', sender: 'ai', message: 'According to analysts, the principal concern is hardware supply chain scaling. NVIDIA data center revenues represent a huge fraction of profits, but supply backlogs through 2027 could cap speed.', sources: [{ source_id: 'f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11', type: 'article' }], created_at: new Date(Date.now() - 3500000) }
];

const mockLearningModules = [
  {
    id: 'l-stocks-101',
    title: 'Stocks 101: Shares & Exchanges',
    description: 'An absolute beginner guide to what stocks are, how companies go public, and why stock prices change.',
    category: 'Stock Market',
    difficulty: 'beginner',
    content: {
      explanation: 'A stock or share represents fractional ownership of a company. When you buy a stock, you become a shareholder. Companies issue stocks to raise cash for expansion. These shares trade on stock exchanges (like the NYSE, BSE, or NSE) where buyers and sellers match. Prices fluctuate based on supply and demand: if a company is performing well, more people want to buy its shares, pushing the price up.',
      examples: [
        'If Apple has 1,000 shares outstanding and you buy 10, you own exactly 1% of Apple. If Apple makes a profit, you might get a portion of it as a cash dividend.'
      ],
      quiz: [
        { question: 'What does buying a stock represent?', options: ['A loan to a company', 'Fractional ownership of a company', 'An insurance policy'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-crypto-101',
    title: 'Crypto 101: Bitcoin & Blockchain',
    description: 'Learn the basics of digital currencies, Bitcoin, and how blockchain networks work without any jargon.',
    category: 'Crypto',
    difficulty: 'beginner',
    content: {
      explanation: 'Cryptocurrency is digital money that does not rely on a central bank or government. Bitcoin was the first cryptocurrency, created in 2009. Instead of a single bank keeping track of balances, a decentralized ledger called a blockchain is maintained across thousands of computers globally. Transactions are secured using cryptography and verified by network participants (mining).',
      examples: [
        'Sending Bitcoin to someone is like sending an email directly to them; there is no bank or processor in between acting as a gatekeeper.'
      ],
      quiz: [
        { question: 'Who controls the Bitcoin network?', options: ['The Federal Reserve', 'A decentralized global network of computers', 'A single tech company'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-commodities-101',
    title: 'Commodities 101: Gold, Oil & Assets',
    description: 'Learn about tangible physical assets like gold, silver, and crude oil, and how they protect against inflation.',
    category: 'Commodities',
    difficulty: 'beginner',
    content: {
      explanation: 'Commodities are basic physical goods used in commerce that are interchangeable with other goods of the same type. They are categorized into Hard Commodities (like Gold, Silver, Copper, and Crude Oil) and Soft Commodities (like Wheat, Coffee, Sugar). Investors trade commodities to diversify portfolios or hedge against inflation since tangible goods tend to hold their value when paper currencies weaken.',
      examples: [
        'Gold is often called a safe haven asset because during times of economic crisis or high inflation, its physical scarcity makes it highly sought after, protecting investor wealth.'
      ],
      quiz: [
        { question: 'Which of the following is considered a hard commodity?', options: ['Wheat', 'Crude Oil', 'Coffee beans'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-jargon-101',
    title: 'Finance Terms: Assets, Profit & Margin',
    description: 'A simple dictionary and guide explaining basic financial terms like Assets, Liabilities, Revenue, Profit, and Margins.',
    category: 'Personal Finance',
    difficulty: 'beginner',
    content: {
      explanation: 'To understand finance, you need to know a few basic terms: Assets are things you own that have value (like cash or property). Liabilities are things you owe to others (like loans). Revenue is the total money a business receives from sales. Profit is the money left over after paying all expenses. Profit Margin is the percentage of revenue that turns into profit.',
      examples: [
        'If you sell a lemonade cup for $10 (Revenue) and it cost $3 to make (Expense), your Profit is $7. Your Profit Margin is 70% ($7 / $10).'
      ],
      quiz: [
        { question: 'What is a financial liability?', options: ['Money owed to others like a debt', 'Property owned by an individual', 'Total quarterly sales revenue'], answer: 0 }
      ]
    }
  },
  {
    id: '71d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b71',
    title: 'Understanding the Sharpe Ratio',
    description: 'Learn how to calculate and use the Sharpe Ratio to evaluate risk-adjusted return performance.',
    category: 'Stock Market',
    difficulty: 'intermediate',
    content: {
      explanation: 'The Sharpe Ratio measures the excess return per unit of deviation in an investment asset. It is computed as (Rp - Rf) / Sp, where Rp is the portfolio return, Rf is the risk-free rate, and Sp is the standard deviation of returns.',
      examples: [
        'Portfolio A returns 15% with 10% volatility. Portfolio B returns 12% with 6% volatility. If the risk-free rate is 2%, Portfolio B has a higher Sharpe ratio of 1.67 vs 1.30 for Portfolio A.'
      ],
      quiz: [
        { question: 'What does a Sharpe Ratio of 2.0 generally imply?', options: ['Poor risk-adjusted return', 'Very good risk-adjusted returns', 'Extreme leverage needed'], answer: 1 }
      ]
    }
  },
  {
    id: '72d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b72',
    title: 'Mutual Funds & Systematic Investment Plans (SIP)',
    description: 'Learn the principles of dollar-cost averaging through systematic investments inside retail mutual funds.',
    category: 'Mutual Funds',
    difficulty: 'beginner',
    content: {
      explanation: 'Mutual Funds pool capital from multiple retail investors to purchase a diversified portfolio of securities. A Systematic Investment Plan (SIP) allows investors to invest a fixed amount regularly (e.g. monthly) to average out acquisition prices.',
      examples: [
        'Investing ₹5000 monthly automatically buys more NAV units when stock markets fall, and fewer units when markets rise, lowering the aggregate cost base over time.'
      ],
      quiz: [
        { question: 'Which index classification covers companies ranked from 101 to 250 in terms of market capitalization in India?', options: ['Large-cap index', 'Mid-cap index', 'Small-cap index'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-banking',
    title: 'Commercial Banking Operations',
    description: 'Understand how commercial banks function, generate credit, and handle fractional reserve models.',
    category: 'Banking',
    difficulty: 'beginner',
    content: {
      explanation: 'Commercial banks act as financial intermediaries. They accept customer deposits (liability) and issue loans (assets). Under fractional reserve banking, a bank is only required to keep a fraction of deposits in reserve cash, lending out the remainder. This credit multiplier effect expands overall money supply in the economy.',
      examples: [
        'If you deposit $1,000 in a bank with a 10% Reserve Ratio, the bank reserves $100 and lends out $900. This $900 is deposited elsewhere, creating another credit expansion cycle.'
      ],
      quiz: [
        { question: 'What is a bank’s primary asset category?', options: ['Customer deposits', 'Outstanding loans issued', 'Physical bank branches'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-assets',
    title: 'Investment Asset Classes',
    description: 'Introduction to Equity, Fixed Income, Real Estate, and Commodity asset allocations.',
    category: 'Investment',
    difficulty: 'beginner',
    content: {
      explanation: 'Asset allocation is the process of distributing investment capitals among different asset categories. Equities represent ownership stakes offering high risk/return. Fixed Income (Bonds) are loans to governments/companies offering stable interest. Commodities (Gold/Oil) act as inflation hedges.',
      examples: [
        'An aggressive investor might assign a 80% stock and 20% bond split, whereas a conservative retiree would choose 30% stocks and 70% bonds to preserve capital.'
      ],
      quiz: [
        { question: 'Which asset class is historically considered the strongest long-term hedge against high inflation?', options: ['Corporate Bonds', 'Cash Deposits', 'Commodities and Real Estate'], answer: 2 }
      ]
    }
  },
  {
    id: 'l-mutualfunds',
    title: 'Mutual Funds & NAV Analysis',
    description: 'Learn the mechanics of equity, debt, hybrid mutual funds, and Net Asset Value (NAV).',
    category: 'Mutual Funds',
    difficulty: 'intermediate',
    content: {
      explanation: 'Mutual Funds are collective investment pools. The fund price is expressed as Net Asset Value (NAV), computed daily as (Total Assets - Total Liabilities) / Outstanding Units. Expense ratios represent the annual fee charged by asset managers to operate the fund.',
      examples: [
        'An Equity Mutual Fund holding $100 million in stocks with 1 million retail units has a NAV of $100. If the holdings rise to $110 million, the NAV adjusts to $110.'
      ],
      quiz: [
        { question: 'What does a mutual fund’s Expense Ratio represent?', options: ['The commission charged to buy units', 'The annual operating fee deducted from NAV', 'The penalty fee for early redemption'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-stockmarket',
    title: 'Stock Market & Equity Valuations',
    description: 'Learn how order books match trades, market capitalization, and dividends.',
    category: 'Stock Market',
    difficulty: 'intermediate',
    content: {
      explanation: 'Stock markets facilitate capital formation. Equity valuation uses market capitalization: Outstanding Shares x Price. Liquid stock exchanges match buyers and sellers using an automated limit order book matching bids and asks.',
      examples: [
        'Company X has 10 million shares trading at $50 per share. Its market capitalization is $500 million. If it earns $25 million annually, its price-to-earnings (P/E) multiplier is 20x.'
      ],
      quiz: [
        { question: 'What does a bid-ask spread represent?', options: ['The broker transaction commission', 'The difference between the highest bid price and lowest ask price', 'The regulatory transaction tax'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-tradefinance',
    title: 'Trade Finance & Letters of Credit',
    description: 'Understand global import-export risk mitigations, Letters of Credit, and Bills of Lading.',
    category: 'Trade Finance',
    difficulty: 'advanced',
    content: {
      explanation: 'Trade Finance mitigates payment risks in international commerce. A Letter of Credit (LC) is a financial guarantee issued by the importer’s bank to pay the exporter once shipping documentation (such as a Bill of Lading) proves cargo dispatch.',
      examples: [
        'A buyer in India purchases heavy machinery from Germany. The Indian bank issues an LC to the German seller. Once the machinery ships, the German seller presents the Bill of Lading to receive guaranteed payment.'
      ],
      quiz: [
        { question: 'Who issues a Letter of Credit?', options: ['The exporter’s shipping agent', 'The importer’s bank', 'The international chambers of commerce'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-economics',
    title: 'Macroeconomics: GDP, Inflation & Central Banks',
    description: 'Learn aggregate demand, supply indicators, interest rates, and Keynesian loops.',
    category: 'Economics',
    difficulty: 'intermediate',
    content: {
      explanation: 'Macroeconomics evaluates aggregate national outputs. Gross Domestic Product (GDP) = Consumption + Investment + Government Spending + Net Exports. Inflation represents general consumer purchasing power decays, managed by central banks via discount rates.',
      examples: [
        'To curb high 8% inflation, a central bank increases benchmark lending rates. This dampens consumption, cools labor markets, and pushes inflation back down.'
      ],
      quiz: [
        { question: 'What is the standard formula for national GDP?', options: ['GDP = Assets + Liabilities', 'GDP = C + I + G + (X - M)', 'GDP = Revenue - Cost of Goods Sold'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-taxation',
    title: 'Corporate and Individual Taxation Systems',
    description: 'Differentiate direct vs indirect taxes, income tax brackets, and capital gains structures.',
    category: 'Taxation',
    difficulty: 'beginner',
    content: {
      explanation: 'Taxation provides public capital funding. Direct taxes (Income, Corporate, Capital Gains) are paid directly by the earning entity. Indirect taxes (GST, VAT) are levied on goods transactions. Capital Gains are split into Short-Term (STCG) and Long-Term (LTCG) based on asset holding durations.',
      examples: [
        'Selling a stock held for 6 months triggers a Short-Term Capital Gains tax, which carries a higher percentage rate compared to holding the asset for over 12 months (LTCG).'
      ],
      quiz: [
        { question: 'Which tax category does Goods & Services Tax (GST) fall under?', options: ['Direct taxation', 'Indirect taxation', 'Wealth inheritance tax'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-budget',
    title: 'Government Budgeting & Deficits',
    description: 'Analyze fiscal deficits, capital expenditures (CapEx), and budget balances.',
    category: 'Budget',
    difficulty: 'intermediate',
    content: {
      explanation: 'A government budget allocates annual fiscal resources. Capital Expenditure (CapEx) builds long-term economic assets (roads, railways). Revenue Expenditure covers daily operational costs. A Fiscal Deficit occurs when total expenditures exceed total non-borrowed tax revenues.',
      examples: [
        'If a nation collects $80 billion in taxes but spends $100 billion, it records a $20 billion Fiscal Deficit, funded by issuing government bonds to institutional markets.'
      ],
      quiz: [
        { question: 'How is a fiscal deficit typically funded?', options: ['By printing physical cash immediately', 'By issuing government treasury bonds to investors', 'By liquidating national gold reserves'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-ratios',
    title: 'Financial Ratios Analysis',
    description: 'Calculate P/E, P/B, Debt-to-Equity, and Liquidity ratios (Current and Quick ratios).',
    category: 'Financial Ratios',
    difficulty: 'intermediate',
    content: {
      explanation: 'Financial ratios measure operational efficiency. Price-to-Earnings (P/E) evaluates stock valuation relative to profits. Debt-to-Equity indicates capital leverage risk. Liquidity (Current Ratio = Current Assets / Current Liabilities) evaluates short-term repayment capacities.',
      examples: [
        'Company A has $200k in cash and inventory, and $100k in trade debts due this year. Its Current Ratio is 2.0x, indicating comfortable short-term liquidity buffer.'
      ],
      quiz: [
        { question: 'Which ratio is best suited to measure corporate leverage risk?', options: ['Price-to-Earnings Ratio', 'Debt-to-Equity Ratio', 'Operating Margin Ratio'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-insurance',
    title: 'Insurance Underwriting & Risk Pools',
    description: 'Learn life, health, and general insurance principles, premiums, and deductibles.',
    category: 'Insurance',
    difficulty: 'beginner',
    content: {
      explanation: 'Insurance operates on risk-pooling concepts. Large cohorts pay regular premiums into a central fund. Actuarial modeling calculates risk probabilities. If a negative event occurs, the fund reimburses the insured, offset by deductibles (the initial amount paid by the policyholder).',
      examples: [
        'A health policy has a $500 deductible. If a hospital bill totals $2,500, the policyholder pays the first $500, and the insurer covers the remaining $2,000.'
      ],
      quiz: [
        { question: 'What is an insurance policy deductible?', options: ['The monthly fee to keep coverage active', 'The amount the policyholder pays out-of-pocket before insurance starts paying', 'The maximum limit the insurer will ever reimburse'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-greeks',
    title: 'Trading Options Greeks',
    description: 'Master Delta, Gamma, Theta, and Vega risk indicators for derivatives management.',
    category: 'Stock Market',
    difficulty: 'advanced',
    content: {
      explanation: 'Options Greeks measure derivative price sensitivities relative to underlying variables. Delta evaluates price changes. Gamma tracks Delta acceleration. Theta measures temporal decay (time value decay). Vega quantifies sensitivity to implied volatility metrics.',
      examples: [
        'A call option with a 0.50 Delta will increase by $0.50 for every $1.00 increase in the underlying stock price.'
      ],
      quiz: [
        { question: 'Which option Greek measures time-decay risk?', options: ['Delta', 'Vega', 'Theta'], answer: 2 }
      ]
    }
  },
  {
    id: 'l-behavioral',
    title: 'Behavioral Finance & Biases',
    description: 'Study cognitive errors, market anomalies, herd behavior, and loss aversion.',
    category: 'Investment',
    difficulty: 'intermediate',
    content: {
      explanation: 'Behavioral Finance combines psychology and economic models. Standard theories assume rational agents, but actual markets display cognitive biases. Loss Aversion causes investors to fear losses twice as much as they value equivalent gains, resulting in holding onto losing assets for too long.',
      examples: [
        'Herd behavior during bubble cycles forces retail investors to buy overvalued tech stocks solely because others are doing so, ignoring intrinsic values.'
      ],
      quiz: [
        { question: 'What does loss aversion describe?', options: ['Selling winning shares too early', 'Fearing financial losses more than appreciating equal gains', 'Diversifying assets excessively'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-defi',
    title: 'Cryptocurrency & DeFi Mechanics',
    description: 'Analyze blockchain layers, smart contracts, and liquidity pool token locks.',
    category: 'Investment',
    difficulty: 'advanced',
    content: {
      explanation: 'Decentralized Finance (DeFi) uses automated smart contracts on public blockchains (like Ethereum) to replicate traditional banking tools (lending, trading) without brokers. Liquidity pools lock token pairs to facilitate automated market maker (AMM) swaps.',
      examples: [
        'A user locks equal parts ETH and USDC in a Uniswap liquidity pool to earn protocol swap fees, exposed to impermanent loss risk.'
      ],
      quiz: [
        { question: 'What executes transactions in DeFi without central intermediaries?', options: ['Stock market clearinghouses', 'Automated smart contracts', 'Central bank payment gateways'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-vc',
    title: 'Venture Capital & Valuations',
    description: 'Learn funding rounds, dilution charts, and valuation caps on convertible notes.',
    category: 'Investment',
    difficulty: 'advanced',
    content: {
      explanation: 'Venture Capital funds early-stage startups. Startups raise capital in successive series (Seed, A, B). Valuation caps on SAFEs (Simple Agreements for Future Equity) protect early investors by setting a maximum conversion price into stock during later priced rounds.',
      examples: [
        'An angel investor puts $100k into a SAFE with a $5M valuation cap. If Series A prices the company at $10M, the angel converts shares at the lower $5M cap, doubling their equity yield.'
      ],
      quiz: [
        { question: 'What does a SAFE valuation cap accomplish?', options: ['Limits the maximum capital a startup can raise', 'Protects early investors by setting a price ceiling for stock conversions', 'Fixes the interest coupon rate on debt notes'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-compounding',
    title: 'Compound Interest & Time Value',
    description: 'Understand simple vs compound interest and how the time value of money grows wealth.',
    category: 'Investment',
    difficulty: 'beginner',
    content: {
      explanation: 'Simple interest is earned only on the initial principal. Compound interest is earned on both the principal and the accumulated interest from previous periods (interest on interest). The Time Value of Money (TVM) states that a dollar today is worth more than a dollar tomorrow because of its earning capacity.',
      examples: [
        'Investing $1,000 at a 10% annual compound rate yields $100 in Year 1. In Year 2, you earn 10% on $1,100 ($110), totaling $1,210 instead of $1,200 under simple interest.'
      ],
      quiz: [
        { question: 'What is the primary difference between simple and compound interest?', options: ['Simple interest rates are higher', 'Compound interest earns return on previously accumulated interest as well as principal', 'Simple interest is only used by central banks'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-bankaccounts',
    title: 'Savings vs. Current Accounts',
    description: 'Learn the differences between deposit accounts, interest rates, and banking features.',
    category: 'Banking',
    difficulty: 'beginner',
    content: {
      explanation: 'Savings Accounts are designed for individuals to store money and earn modest interest, carrying restrictions on monthly withdrawal volumes. Current (Checking) Accounts are intended for businesses and daily transactions, offering unlimited access, overdraft limits, but zero interest yield.',
      examples: [
        'An individual saves ₹100,000 in a savings account to earn 3% interest annually. A retail store opens a current account with overdraft limits to process 100 customer payments daily.'
      ],
      quiz: [
        { question: 'Which account type is best suited for high-frequency business transactions?', options: ['Savings Account', 'Fixed Deposit Account', 'Current Account'], answer: 2 }
      ]
    }
  },
  {
    id: 'l-stocksbonds',
    title: 'Stocks vs. Bonds Explained',
    description: 'Differentiate between equity ownership shares and fixed-income debt instruments.',
    category: 'Stock Market',
    difficulty: 'beginner',
    content: {
      explanation: 'A Stock (Equity) represents fractional ownership in a corporation; shareholders benefit from growth via dividends and stock price rises but carry loss risks. A Bond (Debt) is a loan to a company or government; bondholders receive regular interest coupon payments and a return of principal at maturity, carrying lower risk.',
      examples: [
        'Buying 100 shares of Apple makes you an equity co-owner. Buying an Apple corporate bond makes you a creditor whom Apple promises to pay 4% interest yearly.'
      ],
      quiz: [
        { question: 'What status does a bondholder have relative to the issuing company?', options: ['Equity partner', 'Creditor', 'Board director'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-bankingterms',
    title: 'CRR, SLR & Central Bank Tools',
    description: 'Understand the standard policy ratios used by central banks to manage liquidity.',
    category: 'Banking',
    difficulty: 'beginner',
    content: {
      explanation: 'Central banks control money supplies using statutory requirements. Cash Reserve Ratio (CRR) is the percentage of total customer deposits commercial banks must keep in cash vault reserves at the central bank. Statutory Liquidity Ratio (SLR) is the percentage they must invest in liquid government securities.',
      examples: [
        'If the CRR is set at 4.5%, a bank with ₹1,000,000 in deposits must keep ₹45,000 locked inside the Reserve Bank of India vault, reducing the capital it can lend out.'
      ],
      quiz: [
        { question: 'What is Cash Reserve Ratio (CRR)?', options: ['The interest rate charged to retail borrowers', 'The percentage of deposits banks must hold in cash reserves at the central bank', 'The fee banks charge to manage savings deposits'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-personalbudget',
    title: 'Personal Finance & The 50/30/20 Rule',
    description: 'Learn the basic guidelines for managing personal income, expenditures, and savings.',
    category: 'Budget',
    difficulty: 'beginner',
    content: {
      explanation: 'The 50/30/20 rule is a simple budget roadmap: Allocate 50% of your net income to Needs (rent, bills, groceries), 30% to Wants (dining, hobbies, subscriptions), and 20% to Savings, investments, and debt payments. Establishing an emergency fund of 3-6 months of expenses is the first priority.',
      examples: [
        'Earning ₹50,000 monthly means spending ₹25,000 on core survival needs, keeping ₹15,000 for leisure and shopping, and directing ₹10,000 to investment accounts.'
      ],
      quiz: [
        { question: 'Under the 50/30/20 rule, which category should receive 20% of your income?', options: ['Discretionary lifestyle wants', 'Rent and essential utilities', 'Savings, investments, and debt paydown'], answer: 2 }
      ]
    }
  },
  {
    id: 'l-basicglossary',
    title: 'Core Financial Terminology',
    description: 'Learn the foundational vocabulary used in banking, assets, and liabilities.',
    category: 'Financial Ratios',
    difficulty: 'beginner',
    content: {
      explanation: 'Understanding basic terminology is essential. Assets are things you own that carry economic value (cash, stocks, property). Liabilities are things you owe to others (loans, credit card balances). Net Worth is computed as Assets minus Liabilities. Liquidity indicates how quickly an asset can convert to cash without price discounts.',
      examples: [
        'A house worth $300,000 is an Asset. A mortgage debt of $200,000 is a Liability. The owner’s Net Worth in the house is $100,000. Cash is perfectly liquid, whereas the house is highly illiquid.'
      ],
      quiz: [
        { question: 'How is an individual’s Net Worth calculated?', options: ['Total Income minus Tax deductions', 'Total Assets minus Total Liabilities', 'Monthly Savings multiplied by interest rates'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-inflation',
    title: 'Inflation & CPI (Purchasing Power)',
    description: 'Understand purchasing power, the Consumer Price Index, and inflation indexing.',
    category: 'Economics',
    difficulty: 'beginner',
    content: {
      explanation: 'Inflation represents the gradual rise in prices over time, which erodes the purchasing power of money (a dollar buys less in the future). Central banks measure inflation using the Consumer Price Index (CPI), which tracks price changes for a basket of typical household goods and services.',
      examples: [
        'If inflation runs at 5% annually, a grocery basket costing $100 today will cost $105 next year. The purchasing power of your $100 bill has decreased by 5%.'
      ],
      quiz: [
        { question: 'What does the Consumer Price Index (CPI) measure?', options: ['The total revenue of domestic consumer goods companies', 'The average change over time in prices paid by consumers for goods/services', 'The interest rates commercial banks charge on consumer credit card balances'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-dividend',
    title: 'Dividends & Corporate Share Distributions',
    description: 'Learn how companies distribute profits back to shareholders and dividend yields.',
    category: 'Stock Market',
    difficulty: 'beginner',
    content: {
      explanation: 'A Dividend is a payment made by a corporation to its shareholders, distributing a portion of corporate earnings. Dividend Yield is the annual dividend payment divided by the current stock price, represented as a percentage. Ex-dividend dates establish eligibility for dividend collections.',
      examples: [
        'If a company pays an annual dividend of $2.00 per share and its stock is trading at $50, its Dividend Yield is 4%. Only shareholders who purchase stock before the ex-dividend date receive it.'
      ],
      quiz: [
        { question: 'What does a stock’s Dividend Yield measure?', options: ['The percentage rise in the stock price over the last year', 'The annual dividend payout relative to the share price', 'The ratio of net profit distributed to directors'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-marketcycles',
    title: 'Bull vs. Bear Markets',
    description: 'Differentiate between rising and falling market cycles and corrections.',
    category: 'Stock Market',
    difficulty: 'beginner',
    content: {
      explanation: 'A Bull Market occurs when stock market prices are rising or expected to rise, driven by strong economic growth and optimism. A Bear Market represents a period where stock prices fall 20% or more from recent highs, driven by recession fears and selling cycles.',
      examples: [
        'The dot-com crash of 2000 and the subprime mortgage crisis of 2008 triggered severe Bear Markets, whereas the post-2009 expansion represented the longest Bull Market in history.'
      ],
      quiz: [
        { question: 'By what percentage drop is a Bear Market typically defined relative to recent index peaks?', options: ['A drop of 5% or more', 'A drop of 10% or more', 'A drop of 20% or more'], answer: 2 }
      ]
    }
  },
  {
    id: 'l-creditscores',
    title: 'Credit Scores & Borrowing Risks',
    description: 'Understand FICO/CIBIL ratings, credit utilization, and debt management.',
    category: 'Banking',
    difficulty: 'beginner',
    content: {
      explanation: 'A Credit Score is a numerical rating representing a consumer’s creditworthiness, based on credit report histories (repayment timelines, total debts, types of credit, and credit utilization ratio—how much credit you use relative to your total credit limit). High scores translate to cheaper interest rates on loans.',
      examples: [
        'An individual with a credit score of 780 easily secures a mortgage at a 6.2% interest rate, while someone with a score of 590 is rejected or charged a high 9.5% rate.'
      ],
      quiz: [
        { question: 'What is a Credit Utilization Ratio?', options: ['The percentage of income used to pay off debts', 'The amount of revolving credit you use relative to your total credit limit', 'The ratio of credit cards to auto loan accounts'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-exchanges',
    title: 'Stock Exchanges & Market Indexes',
    description: 'Learn the difference between stock trading venues and weighted indices.',
    category: 'Stock Market',
    difficulty: 'beginner',
    content: {
      explanation: 'A Stock Exchange is the actual physical or digital marketplace where stock shares are bought and sold (e.g. NSE, BSE, NYSE). A Market Index is a statistical measure of the price performance of a selected group of stocks representing a sector or the whole market (e.g. NIFTY 50, S&P 500), typically weighted by market capitalization.',
      examples: [
        'Reliance Industries trades on the National Stock Exchange (NSE). The NIFTY 50 is the Index that tracks the performance of Reliance and 49 other top-tier Indian companies.'
      ],
      quiz: [
        { question: 'What is the relationship between the NSE and the NIFTY 50?', options: ['NSE is the index and NIFTY 50 is the stock exchange', 'NSE is the stock exchange and NIFTY 50 is the index tracking top companies', 'They are competing stock exchange venues in Mumbai'], answer: 1 }
      ]
    }
  },
  {
    id: 'l-fiatgold',
    title: 'The Gold Standard vs. Fiat Currency',
    description: 'Explore the history of money backing, sovereign legal tender, and central bank printing.',
    category: 'Economics',
    difficulty: 'beginner',
    content: {
      explanation: 'The Gold Standard was a system where a nation’s currency value was directly linked to a specific amount of physical gold. Today, almost all nations use Fiat Currency—legal tender backed only by the issuing government’s decree and public trust, not linked to any physical commodity, allowing central banks to adjust money supply.',
      examples: [
        'Under the gold standard, you could trade paper dollars directly for physical gold coins. Today, a $20 fiat bill carries value because the US government declares it as legal tender for debts.'
      ],
      quiz: [
        { question: 'What backs fiat currency in modern economies?', options: ['Physical gold reserves in central vaults', 'Public trust and government decree backing it as legal tender', 'International oil market agreements'], answer: 1 }
      ]
    }
  }
];

const mockUserLearningProgress = [
  { user_id: 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1', module_id: '71d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b71', status: 'completed', quiz_score: 100.00, completed_at: new Date() }
];

const mockAuditLogs = [
  { id: 'l1', user_email: 'investor.pro@example.com', action: 'Uploaded report: q2_portfolio_audit.pdf', timestamp: new Date(Date.now() - 7200000) },
  { id: 'l2', user_email: 'admin@ai-platform.com', action: 'Updated System Settings: temperature set to 0.7', timestamp: new Date() }
];

const mockSystemSettings = {
  llm_model: 'gemini-1.5-pro',
  temperature: 0.7,
  token_limit: 2048,
  cache_ttl_seconds: 3600
};

module.exports = {
  users: mockUsers,
  preferences: mockPreferences,
  categories: mockCategories,
  companies: mockCompanies,
  articles: mockArticles,
  articleCompanies: mockArticleCompanies,
  bookmarks: mockBookmarks,
  watchlists: mockWatchlists,
  watchlistCompanies: mockWatchlistCompanies,
  watchlistHistory: mockWatchlistHistory,
  uploadedReports: mockUploadedReports,
  aiSummaries: mockAISummaries,
  notifications: mockNotifications,
  chatSessions: mockChatSessions,
  chatMessages: mockChatMessages,
  learningModules: mockLearningModules,
  userLearningProgress: mockUserLearningProgress,
  auditLogs: mockAuditLogs,
  settings: mockSystemSettings
};
