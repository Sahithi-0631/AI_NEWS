const https = require('https');
const { MarketIndex, SectorPerformance } = require('../domain/Market');

// Stateful indices list updated dynamically in memory to simulate live ticker feeds.
const indicesStore = {
  'SENSEX': { symbol: 'SENSEX', name: 'BSE Sensex', price: 77763.91, change: -120.50, change_percent: -0.15, category: 'Indian' },
  'NIFTY50': { symbol: 'NIFTY50', name: 'Nifty 50', price: 24270.85, change: -35.20, change_percent: -0.14, category: 'Indian' },
  'BANKNIFTY': { symbol: 'BANKNIFTY', name: 'Nifty Bank', price: 57938.50, change: -150.80, change_percent: -0.26, category: 'Indian' },
  'NASDAQ': { symbol: 'NASDAQ', name: 'NASDAQ Composite', price: 25832.67, change: 210.45, change_percent: 0.82, category: 'Global' },
  'DJIA': { symbol: 'DJIA', name: 'Dow Jones Industrial Average', price: 52900.07, change: 180.20, change_percent: 0.34, category: 'Global' },
  'SPX': { symbol: 'SPX', name: 'S&P 500 Index', price: 7483.24, change: 45.30, change_percent: 0.61, category: 'Global' },
  'GOLD': { symbol: 'GOLD', name: 'Gold Spot ($/oz)', price: 2380.40, change: 12.80, change_percent: 0.54, category: 'Commodity' },
  'SILVER': { symbol: 'SILVER', name: 'Silver Spot ($/oz)', price: 30.25, change: 0.45, change_percent: 1.51, category: 'Commodity' },
  'OIL': { symbol: 'OIL', name: 'Brent Crude Oil ($/bbl)', price: 72.10, change: -0.85, change_percent: -1.17, category: 'Commodity' },
  'BTC': { symbol: 'BTC', name: 'Bitcoin (USD)', price: 63100.00, change: 450.00, change_percent: 0.72, category: 'Crypto' },
  'ETH': { symbol: 'ETH', name: 'Ethereum (USD)', price: 1776.77, change: -25.20, change_percent: -1.40, category: 'Crypto' },
  'USDINR': { symbol: 'USDINR', name: 'USD / INR', price: 95.41, change: 0.12, change_percent: 0.13, category: 'Forex' },
  'EURUSD': { symbol: 'EURUSD', name: 'EUR / USD', price: 1.0824, change: -0.0012, change_percent: -0.11, category: 'Forex' },
  'GBPUSD': { symbol: 'GBPUSD', name: 'GBP / USD', price: 1.2750, change: 0.0022, change_percent: 0.17, category: 'Forex' },
  'NVDA': { symbol: 'NVDA', name: 'NVIDIA Corp (USD)', price: 130.40, change: 5.20, change_percent: 4.15, category: 'Stocks' },
  'AAPL': { symbol: 'AAPL', name: 'Apple Inc (USD)', price: 215.10, change: -2.40, change_percent: -1.10, category: 'Stocks' },
  'TSLA': { symbol: 'TSLA', name: 'Tesla Inc (USD)', price: 198.20, change: -8.40, change_percent: -4.07, category: 'Stocks' },
  'MSFT': { symbol: 'MSFT', name: 'Microsoft Corp (USD)', price: 450.25, change: 6.80, change_percent: 1.53, category: 'Stocks' },
  'RELIANCE': { symbol: 'RELIANCE', name: 'Reliance Industries (INR)', price: 2980.50, change: 74.20, change_percent: 2.55, category: 'Stocks' },
  'HDFC': { symbol: 'HDFC', name: 'HDFC Bank Ltd (INR)', price: 1650.00, change: 28.00, change_percent: 1.73, category: 'Stocks' },
  'INFY': { symbol: 'INFY', name: 'Infosys Ltd (INR)', price: 1540.30, change: -34.50, change_percent: -2.19, category: 'Stocks' }
};

const symbolMapping = {
  'SENSEX': '^BSESN',
  'NIFTY50': '^NSEI',
  'BANKNIFTY': '^NSEBANK',
  'NASDAQ': '^IXIC',
  'DJIA': '^DJI',
  'SPX': '^GSPC',
  'GOLD': 'GC=F',
  'SILVER': 'SI=F',
  'OIL': 'BZ=F',
  'BTC': 'BTC-USD',
  'ETH': 'ETH-USD',
  'USDINR': 'INR=X',
  'EURUSD': 'EURUSD=X',
  'GBPUSD': 'GBPUSD=X',
  'NVDA': 'NVDA',
  'AAPL': 'AAPL',
  'TSLA': 'TSLA',
  'MSFT': 'MSFT',
  'RELIANCE': 'RELIANCE.NS',
  'HDFC': 'HDFCBANK.NS',
  'INFY': 'INFY.NS'
};

const sectorPerformanceStore = [
  { sector: 'Technology', change_percent: 2.45 },
  { sector: 'Healthcare', change_percent: 1.12 },
  { sector: 'Financials', change_percent: -0.58 },
  { sector: 'Energy', change_percent: -1.20 },
  { sector: 'Consumer Goods', change_percent: 0.45 }
];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (err) {
          reject(err);
        }
      });
    }).on('error', reject);
  });
}

// Background poller updating indicesStore from Yahoo Finance API
async function updateAllIndicesFromYahooFinance() {
  const promises = Object.keys(indicesStore).map(async (key) => {
    const yfsymbol = symbolMapping[key];
    if (!yfsymbol) return;
    try {
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yfsymbol}?range=1d&interval=1m`;
      const res = await fetchJson(url);
      if (res.chart && res.chart.result && res.chart.result[0]) {
        const meta = res.chart.result[0].meta;
        const price = meta.regularMarketPrice;
        const prevClose = meta.chartPreviousClose || meta.previousClose;
        if (price !== undefined && prevClose !== undefined) {
          const change = price - prevClose;
          const change_percent = (change / prevClose) * 100;
          
          indicesStore[key].price = parseFloat(price.toFixed(key === 'EURUSD' || key === 'GBPUSD' ? 4 : 2));
          indicesStore[key].change = parseFloat(change.toFixed(key === 'EURUSD' || key === 'GBPUSD' ? 4 : 2));
          indicesStore[key].change_percent = parseFloat(change_percent.toFixed(2));
        }
      }
    } catch (err) {
      // Quietly fall back, keeping current in-memory value
    }
  });
  await Promise.all(promises);
}

// Run immediately on startup
updateAllIndicesFromYahooFinance();
// Update every 15 seconds
setInterval(updateAllIndicesFromYahooFinance, 15000);

class MarketRepository {
  async getIndices() {
    return Object.values(indicesStore).map(i => new MarketIndex(i));
  }

  async getMovers() {
    const stocks = Object.values(indicesStore).filter(item => item.category === 'Stocks');
    
    // Sort by change_percent descending
    const sorted = [...stocks].sort((a, b) => b.change_percent - a.change_percent);
    
    const gainers = sorted.slice(0, 3).map(s => ({
      symbol: s.symbol,
      name: s.name.replace(' (USD)', '').replace(' (INR)', ''),
      price: s.price.toFixed(2),
      change: (s.change >= 0 ? '+' : '') + s.change.toFixed(2),
      change_percent: (s.change_percent >= 0 ? '+' : '') + s.change_percent.toFixed(2) + '%'
    }));
    
    const losers = sorted.slice(-3).reverse().map(s => ({
      symbol: s.symbol,
      name: s.name.replace(' (USD)', '').replace(' (INR)', ''),
      price: s.price.toFixed(2),
      change: (s.change >= 0 ? '+' : '') + s.change.toFixed(2),
      change_percent: (s.change_percent >= 0 ? '+' : '') + s.change_percent.toFixed(2) + '%'
    }));
    
    return { gainers, losers };
  }

  async getSectors() {
    return sectorPerformanceStore.map(s => new SectorPerformance(s));
  }

  async getHistoricalData(symbol, range = '1M') {
    const yfsymbol = symbolMapping[symbol.toUpperCase()];
    if (!yfsymbol) {
      return this.getMockHistoricalData(symbol, range);
    }
    
    try {
      let yfRange = '1mo';
      let yfInterval = '1d';
      
      if (range === '1D') {
        yfRange = '1d';
        yfInterval = '5m';
      } else if (range === '1W') {
        yfRange = '5d';
        yfInterval = '15m';
      } else if (range === '1Y') {
        yfRange = '1y';
        yfInterval = '1wk';
      }
      
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yfsymbol}?range=${yfRange}&interval=${yfInterval}`;
      const res = await fetchJson(url);
      
      if (res.chart && res.chart.result && res.chart.result[0]) {
        const result = res.chart.result[0];
        const timestamps = result.timestamp || [];
        const closes = result.indicators.quote[0].close || [];
        
        const history = [];
        for (let i = 0; i < timestamps.length; i++) {
          if (closes[i] !== null && closes[i] !== undefined) {
            history.push({
              timestamp: new Date(timestamps[i] * 1000).toISOString(),
              price: parseFloat(closes[i].toFixed(symbol.toUpperCase() === 'EURUSD' || symbol.toUpperCase() === 'GBPUSD' ? 4 : 2))
            });
          }
        }
        
        if (history.length > 0) {
          return history;
        }
      }
    } catch (err) {
      // Quietly fall back
    }
    
    return this.getMockHistoricalData(symbol, range);
  }

  getMockHistoricalData(symbol, range) {
    const pointsCount = range === '1D' ? 24 : range === '1W' ? 7 : range === '1M' ? 30 : 12;
    const history = [];
    const basePrice = indicesStore[symbol.toUpperCase()] ? indicesStore[symbol.toUpperCase()].price : 100;
    
    let now = Date.now();
    let step = 24 * 3600 * 1000;
    if (range === '1D') step = 3600 * 1000;
    if (range === '1W') step = 24 * 3600 * 1000;
    if (range === '1Y') step = 30 * 24 * 3600 * 1000;

    for (let i = pointsCount; i >= 0; i--) {
      const timestamp = new Date(now - i * step).toISOString();
      const wave = Math.sin(i * 0.4) * 0.02 + Math.cos(i * 0.1) * 0.03;
      const noise = (Math.random() - 0.5) * 0.01;
      const price = basePrice * (1 + wave + noise);
      
      history.push({ timestamp, price: parseFloat(price.toFixed(symbol === 'EURUSD' || symbol === 'GBPUSD' ? 4 : 2)) });
    }
    return history;
  }
}

module.exports = new MarketRepository();
