const newsUseCases = require('../../src/usecases/NewsUseCases');
const summaryUseCases = require('../../src/usecases/AISummaryUseCases');
const learningUseCases = require('../../src/usecases/LearningUseCases');

describe('AI Financial Intelligence Platform - Unit Tests', () => {
  const userId = 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1';

  describe('NewsUseCases', () => {
    test('should fetch news feed articles successfully', async () => {
      const feed = await newsUseCases.getNewsFeed({ limit: 2, userId });
      expect(feed).toBeInstanceOf(Array);
      expect(feed.length).toBeLessThanOrEqual(2);
      expect(feed[0]).toHaveProperty('title');
      expect(feed[0]).toHaveProperty('is_bookmarked');
    });

    test('should toggle bookmark state on articles', async () => {
      const artId = 'f2d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b12';
      const result = await newsUseCases.toggleBookmark(userId, { articleId: artId });
      expect(result).toHaveProperty('bookmarked');
      expect(typeof result.bookmarked).toBe('boolean');
    });
  });

  describe('AISummaryUseCases', () => {
    test('should regenerate AI article summaries with correct fields', async () => {
      const artId = 'f1d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b11';
      const summary = await summaryUseCases.regenerateSummary(artId, null);
      
      expect(summary).toHaveProperty('summary_text');
      expect(summary.key_takeaways).toBeInstanceOf(Array);
      expect(summary.important_numbers).toBeInstanceOf(Array);
      expect(summary.market_impact).toMatch(/bullish|bearish|neutral/);
      expect(summary.glossary).toBeInstanceOf(Object);
    });
  });

  describe('LearningUseCases', () => {
    test('should grade quizzes correctly and update progress status', async () => {
      // Sharpe Ratio module quiz answer is option 1 (correct)
      const moduleId = '71d8c9b2-3f7d-4a8b-9e2c-5d6e7f8a9b71';
      const successResult = await learningUseCases.submitQuiz(userId, moduleId, { answers: [1] });
      
      expect(successResult.score).toBe(100);
      expect(successResult.status).toBe('completed');

      const failResult = await learningUseCases.submitQuiz(userId, moduleId, { answers: [0] });
      expect(failResult.score).toBe(0);
      expect(failResult.status).toBe('started');
    });
  });
});
