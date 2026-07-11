const express = require('express');
const router = express.Router();
const winston = require('winston');

// Import use cases
const newsUseCases = require('../usecases/NewsUseCases');
const summaryUseCases = require('../usecases/AISummaryUseCases');
const chatUseCases = require('../usecases/ChatUseCases');
const marketUseCases = require('../usecases/MarketUseCases');
const learningUseCases = require('../usecases/LearningUseCases');
const reportUseCases = require('../usecases/ReportUseCases');
const notificationUseCases = require('../usecases/NotificationUseCases');

const logger = winston.createLogger({
  level: 'info',
  transports: [new winston.transports.Console()]
});

// Middleware to extract active User ID from headers (for testing/mocking)
// Defaults to the premium investor mock ID if not provided
const extractUser = (req, res, next) => {
  req.userId = req.headers['x-user-id'] || 'b27e8d72-fcfa-45b7-8dbf-c0c53ad8d7a1';
  req.userEmail = req.headers['x-user-email'] || 'investor.pro@example.com';
  req.userRole = req.headers['x-user-role'] || 'premium';
  next();
};

router.use(extractUser);

// =========================================================================
// 1. NEWS MODULE
// =========================================================================

router.get('/categories', async (req, res, next) => {
  try {
    const list = await newsUseCases.getCategories();
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.get('/news', async (req, res, next) => {
  try {
    const { categoryId, search, sentiment, date, limit, offset } = req.query;
    const list = await newsUseCases.getNewsFeed({
      categoryId,
      search,
      sentiment,
      date,
      limit: parseInt(limit || 10),
      offset: parseInt(offset || 0),
      userId: req.userId
    });
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.get('/news/:id', async (req, res, next) => {
  try {
    const item = await newsUseCases.getArticleDetails(req.params.id, req.userId);
    if (!item) return res.status(404).json({ success: false, error: 'Article not found' });
    res.json({ success: true, data: item });
  } catch (err) { next(err); }
});

router.post('/bookmarks', async (req, res, next) => {
  try {
    const { articleId, reportId } = req.body;
    const result = await newsUseCases.toggleBookmark(req.userId, { articleId, reportId });
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.get('/bookmarks', async (req, res, next) => {
  try {
    const list = await newsUseCases.getBookmarkedArticles(req.userId);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

// =========================================================================
// 2. AI SUMMARIZATION MODULE
// =========================================================================

router.get('/news/:id/summary', async (req, res, next) => {
  try {
    const summary = await summaryUseCases.getSummary(req.params.id, null);
    if (!summary) return res.status(404).json({ success: false, error: 'Summary not found' });
    res.json({ success: true, data: summary });
  } catch (err) { next(err); }
});

router.post('/news/:id/summary/regenerate', async (req, res, next) => {
  try {
    const summary = await summaryUseCases.regenerateSummary(req.params.id, null);
    res.json({ success: true, data: summary });
  } catch (err) { next(err); }
});

// =========================================================================
// 3. AI CHAT ASSISTANT
// =========================================================================

router.get('/chat/sessions', async (req, res, next) => {
  try {
    const list = await chatUseCases.getSessions(req.userId, req.query.search);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.post('/chat/sessions', async (req, res, next) => {
  try {
    const { title } = req.body;
    const session = await chatUseCases.createSession(req.userId, title || 'New Conversation');
    res.json({ success: true, data: session });
  } catch (err) { next(err); }
});

router.delete('/chat/sessions/:id', async (req, res, next) => {
  try {
    const deleted = await chatUseCases.deleteSession(req.params.id);
    res.json({ success: true, deleted });
  } catch (err) { next(err); }
});

router.get('/chat/sessions/:id/messages', async (req, res, next) => {
  try {
    const list = await chatUseCases.getMessages(req.params.id);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.post('/chat/sessions/:id/messages', async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ success: false, error: 'Message payload is required' });
    
    // HTML Sanitization block escaping injection markers (XSS protection)
    const sanitized = message.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    
    const reply = await chatUseCases.sendMessage(req.params.id, req.userId, sanitized);
    res.json({ success: true, data: reply });
  } catch (err) { next(err); }
});

// =========================================================================
// 5. MARKET DASHBOARD
// =========================================================================

router.get('/markets/indices', async (req, res, next) => {
  try {
    const list = await marketUseCases.getIndices();
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.get('/markets/movers', async (req, res, next) => {
  try {
    const movers = await marketUseCases.getMovers();
    res.json({ success: true, data: movers });
  } catch (err) { next(err); }
});

router.get('/markets/sectors', async (req, res, next) => {
  try {
    const list = await marketUseCases.getSectors();
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.get('/markets/history/:symbol', async (req, res, next) => {
  try {
    const list = await marketUseCases.getHistoricalData(req.params.symbol, req.query.range);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

// =========================================================================
// 6. FINANCE LEARNING CENTER
// =========================================================================

router.get('/learning/modules', async (req, res, next) => {
  try {
    const list = await learningUseCases.getModulesList(req.userId);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.get('/learning/modules/:id', async (req, res, next) => {
  try {
    const details = await learningUseCases.getModuleDetails(req.params.id, req.userId);
    if (!details) return res.status(404).json({ success: false, error: 'Module not found' });
    res.json({ success: true, data: details });
  } catch (err) { next(err); }
});

router.post('/learning/modules/:id/progress', async (req, res, next) => {
  try {
    const { answers } = req.body;
    if (!answers) return res.status(400).json({ success: false, error: 'Answers payload array is required' });
    const result = await learningUseCases.submitQuiz(req.userId, req.params.id, { answers });
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.post('/learning/modules/:id/bookmark', async (req, res, next) => {
  try {
    const result = await learningUseCases.toggleModuleBookmark(req.userId, req.params.id);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

// =========================================================================
// 7. FINANCIAL REPORT ANALYZER
// =========================================================================

router.get('/reports', async (req, res, next) => {
  try {
    const list = await reportUseCases.getReportsList(req.userId);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.get('/reports/:id', async (req, res, next) => {
  try {
    const analysis = await reportUseCases.getReportAnalysis(req.params.id);
    if (!analysis) return res.status(404).json({ success: false, error: 'Report not found' });
    res.json({ success: true, data: analysis });
  } catch (err) { next(err); }
});

router.post('/reports/upload', async (req, res, next) => {
  try {
    if (!req.files || !req.files.report) {
      return res.status(400).json({ success: false, error: 'No PDF file was uploaded' });
    }
    const uploadedFile = req.files.report;
    const report = await reportUseCases.uploadReport(req.userId, {
      fileName: uploadedFile.name,
      fileSize: uploadedFile.size,
      mimeType: uploadedFile.mimetype,
      fileData: uploadedFile.data
    });
    res.json({ success: true, data: report });
  } catch (err) { next(err); }
});

router.get('/reports/compare', async (req, res, next) => {
  try {
    const { id1, id2 } = req.query;
    if (!id1 || !id2) return res.status(400).json({ success: false, error: 'Parameters id1 and id2 are required' });
    const comparison = await reportUseCases.compareReports(id1, id2);
    res.json({ success: true, data: comparison });
  } catch (err) { next(err); }
});

router.delete('/reports/:id', async (req, res, next) => {
  try {
    const success = await reportUseCases.deleteReport(req.params.id);
    res.json({ success: true, deleted: success });
  } catch (err) { next(err); }
});

// =========================================================================
// 9. NOTIFICATIONS
// =========================================================================

router.get('/notifications', async (req, res, next) => {
  try {
    const list = await notificationUseCases.getNotifications(req.userId);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.post('/notifications/:id/read', async (req, res, next) => {
  try {
    const success = await notificationUseCases.markAsRead(req.params.id);
    res.json({ success: true, data: success });
  } catch (err) { next(err); }
});

router.post('/notifications/read-all', async (req, res, next) => {
  try {
    const success = await notificationUseCases.markAllAsRead(req.userId);
    res.json({ success: true, data: success });
  } catch (err) { next(err); }
});

router.get('/notifications/settings', async (req, res, next) => {
  try {
    const settings = await notificationUseCases.getSettings(req.userId);
    res.json({ success: true, data: settings });
  } catch (err) { next(err); }
});

router.put('/notifications/settings', async (req, res, next) => {
  try {
    const settings = await notificationUseCases.updateSettings(req.userId, req.body);
    res.json({ success: true, data: settings });
  } catch (err) { next(err); }
});

router.post('/notifications/test-trigger', async (req, res, next) => {
  try {
    const result = await notificationUseCases.triggerTestNotification(req.userId);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

module.exports = router;
