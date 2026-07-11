const db = require('../../src/repositories/DatabaseConnection');
const articleRepo = require('../../src/repositories/ArticleRepository');

describe('AI Financial Intelligence Platform - Integration Tests', () => {
  test('should state connection status (online or local fallback)', () => {
    const isOnline = db.isOnline();
    expect(typeof isOnline).toBe('boolean');
    console.log(`[TEST INTEGRATION]: Database status online = ${isOnline}`);
  });

  test('ArticleRepository should fall back to mock files if db is offline', async () => {
    const articles = await articleRepo.getArticles({ limit: 1 });
    expect(articles).toBeInstanceOf(Array);
    expect(articles.length).toBe(1);
    expect(articles[0]).toHaveProperty('title');
  });
});
