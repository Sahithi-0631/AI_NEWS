class MarketIndex {
  constructor({ symbol, name, price, change, change_percent, category }) {
    this.symbol = symbol;
    this.name = name;
    this.price = parseFloat(price || 0.0);
    this.change = parseFloat(change || 0.0);
    this.change_percent = parseFloat(change_percent || 0.0);
    this.category = category; // 'Indian', 'Global', 'Commodity', 'Crypto', 'Forex'
  }
}

class SectorPerformance {
  constructor({ sector, change_percent }) {
    this.sector = sector;
    this.change_percent = parseFloat(change_percent || 0.0);
  }
}

module.exports = { MarketIndex, SectorPerformance };
