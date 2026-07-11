const request = require('supertest');
const app = require('../../server');

describe('AI Financial Intelligence Platform - API Route Tests', () => {
  describe('GET /api/categories', () => {
    test('should return list of news categories', async () => {
      const res = await request(app)
        .get('/api/categories')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data[0]).toHaveProperty('slug');
    });
  });

  describe('GET /api/news', () => {
    test('should return filtered paginated news feed', async () => {
      const res = await request(app)
        .get('/api/news?limit=2')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeLessThanOrEqual(2);
    });
  });

  describe('Markets Dashboard APIs', () => {
    test('should fetch live indicators indices', async () => {
      const res = await request(app)
        .get('/api/markets/indices')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.some(i => i.symbol === 'NIFTY50')).toBe(true);
    });

    test('should fetch historical time series updates', async () => {
      const res = await request(app)
        .get('/api/markets/history/NIFTY50?range=1M')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data[0]).toHaveProperty('timestamp');
      expect(res.body.data[0]).toHaveProperty('price');
    });
  });

  describe('AI Chat Assistant APIs', () => {
    test('should retrieve active user sessions', async () => {
      const res = await request(app)
        .get('/api/chat/sessions')
        .set('x-user-id', 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeInstanceOf(Array);
    });
  });
});
