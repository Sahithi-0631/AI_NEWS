const chatRepo = require('../repositories/ChatRepository');
const articleRepo = require('../repositories/ArticleRepository');

class ChatUseCases {
  async getSessions(userId, search) {
    return await chatRepo.getSessions(userId, search);
  }

  async createSession(userId, title) {
    return await chatRepo.createSession(userId, title);
  }

  async deleteSession(id) {
    return await chatRepo.deleteSession(id);
  }

  async getMessages(sessionId) {
    return await chatRepo.getMessages(sessionId);
  }

  async sendMessage(sessionId, userId, userMessage) {
    // 1. Store the user's message
    await chatRepo.insertMessage(sessionId, 'user', userMessage);

    // 2. Formulate simulated AI response with citations based on content keywords
    const text = userMessage.toLowerCase();
    let reply = '';
    const sources = [];

    // Retrieve references from DB for citation simulation
    const articles = await articleRepo.getArticles({ limit: 10 });
    const rbiArticle = articles.find(a => a.title.toLowerCase().includes('rbi'));
    const sebiArticle = articles.find(a => a.title.toLowerCase().includes('sebi'));
    const inflationArticle = articles.find(a => a.title.toLowerCase().includes('inflation'));
    const nvdaArticle = articles.find(a => a.title.toLowerCase().includes('nvidia'));

    if (text.includes('gdp')) {
      reply = `### Gross Domestic Product (GDP) Explanation
Gross Domestic Product (GDP) represents the total monetary value of all finished goods and services produced within a country's borders during a specific time period. It functions as a comprehensive scorecard of a country's economic health.

**Core Formula:**
$$GDP = C + I + G + (X - M)$$
- **C**: Private Consumption
- **I**: Gross Private Investment
- **G**: Government Investment & Spending
- **X - M**: Net Exports (Exports minus Imports)

GDP growth signals a healthy expansion, but rapid increases alongside high capacity utilization can lead to inflation pressures, forcing central banks to adjust policy rates.`;
    } 
    else if (text.includes('repo') || text.includes('rbi')) {
      reply = `### RBI Repo Rate & Monetary Policy
The **Repo Rate** (Repurchase Rate) is the benchmark interest rate at which the **Reserve Bank of India (RBI)** lends short-term liquidity to commercial banks. 

**Key Takeaways:**
1. **Current Rate**: The repo rate is maintained at **6.50%**.
2. **Mechanism**: Increasing the repo rate makes commercial bank borrowing expensive, which cools down credit generation and tempers consumer demands to combat inflation.
3. **Implications**: A pause signals stable growth forecasts but persistent alignment efforts toward the 4.0% inflation target.`;

      if (rbiArticle) {
        sources.push({ source_id: rbiArticle.id, type: 'article', title: rbiArticle.title });
      }
    } 
    else if (text.includes('sebi') || text.includes('regulation')) {
      reply = `### SEBI Regulations & Investor Protection
The **Securities and Exchange Board of India (SEBI)** is the primary regulator for securities markets in India. It oversees stock exchanges, mutual funds, and portfolio managers.

**Recent Directives:**
- **Liquidity Buffers**: Guidelines require mutual funds to hold minimum cash levels and perform stress testing on mid-cap/small-cap allocations.
- **Categorization Guidelines**: Clear boundaries prevent thematic funds from holding unrelated micro-cap equities.`;

      if (sebiArticle) {
        sources.push({ source_id: sebiArticle.id, type: 'article', title: sebiArticle.title });
      }
    } 
    else if (text.includes('inflation')) {
      reply = `### Inflation & Central Bank Controls
**Inflation** measures the rate of increase in price levels of a basket of consumer goods and services over time, directly eroding household purchasing power.

**Key Concepts:**
- **CPI (Consumer Price Index)**: Measures inflation from the buyer's perspective.
- **WPI (Wholesale Price Index)**: Measures prices at the factory gate.
- Central banks target a **4.0% inflation index** (with a $\\pm$ 2% tolerance band) to ensure price stability without hampering growth dynamics.`;

      if (inflationArticle) {
        sources.push({ source_id: inflationArticle.id, type: 'article', title: inflationArticle.title });
      }
    } 
    else if (text.includes('compare') || text.includes('nvidia') || text.includes('apple') || text.includes('nvda') || text.includes('aapl')) {
      reply = `### Company Comparison: NVIDIA (NVDA) vs Apple (AAPL)
Here is a side-by-side comparison of the technology giants:

| Metric | NVIDIA Corporation (NVDA) | Apple Inc. (AAPL) |
| :--- | :--- | :--- |
| **CEO** | Jensen Huang | Tim Cook |
| **Market Cap** | $2.98 Trillion | $3.24 Trillion |
| **Revenue** | $60.9 Billion | $385.7 Billion |
| **P/E Ratio** | 72.4x | 29.8x |
| **ROE** | 64.2% | 154.3% |

**Summary**: NVIDIA displays hyper-growth characteristics driven by GPU infrastructure backlogs, whereas Apple demonstrates massive cash-flow generation and strong shareholder equity returns (ROE).`;

      if (nvdaArticle) {
        sources.push({ source_id: nvdaArticle.id, type: 'article', title: nvdaArticle.title });
      }
    } 
    else if (text.includes('summarize') || text.includes('news')) {
      reply = `### Latest Financial Summary
Here are the trending updates in the financial landscape:
1. **NVIDIA** reports blowout numbers with expanding profit margins.
2. **Inflation** index drops to 2.1%, triggering rate cut options.
3. **RBI** holds rate decisions unchanged at 6.5%.`;

      if (articles.length > 0) {
        articles.slice(0, 2).forEach(a => {
          sources.push({ source_id: a.id, type: 'article', title: a.title });
        });
      }
    } 
    else {
      reply = `### AI Financial Advisor Response
Hello! I can explain core financial concepts, parse regulatory updates, compile company profiles, or compare tickers. 

**Common Templates:**
- *\"Explain Inflation and GDP\"*
- *\"Explain the current RBI Repo Rate rules\"*
- *\"Compare NVIDIA and Apple financials\"*
- *\"Summarize the latest financial news\"*

*Disclaimer: All analysis templates are generated by simulated AI engines. This does not constitute professional investment advice.*`;
    }

    // 3. Store AI response
    return await chatRepo.insertMessage(sessionId, 'ai', reply, sources);
  }
}

module.exports = new ChatUseCases();
