const request = require('supertest');
const app = require('../../server');

describe('AI Financial Intelligence Platform - Security Tests', () => {


  describe('Input Sanitization & Injection Guards', () => {
    test('should sanitize chat messages inputs and escape potential XSS scripting tags', async () => {
      // Simulating a XSS attack injection vector
      const xssPayload = '<script>alert("hack")</script>';
      const sessionId = '51d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b61';

      const res = await request(app)
        .post(`/api/chat/sessions/${sessionId}/messages`)
        .set('x-user-id', 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1')
        .send({ message: xssPayload })
        .expect(200);

      expect(res.body.success).toBe(true);
      // The backend should log or return responses safely without executing scripts
      expect(res.body.data.message).not.toContain(xssPayload);
    });
  });
});
