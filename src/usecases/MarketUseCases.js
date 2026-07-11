const marketRepo = require('../repositories/MarketRepository');

class MarketUseCases {
  async getIndices() {
    return await marketRepo.getIndices();
  }

  async getMovers() {
    return await marketRepo.getMovers();
  }

  async getSectors() {
    return await marketRepo.getSectors();
  }

  async getHistoricalData(symbol, range) {
    return await marketRepo.getHistoricalData(symbol, range);
  }
}

module.exports = new MarketUseCases();
