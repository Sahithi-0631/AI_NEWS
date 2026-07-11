const db = require('./DatabaseConnection');
const mockDb = require('./MockDatabase');
const { AISummary } = require('../domain/AISummary');

class AISummaryRepository {
  async getSummaryByArticleId(articleId) {
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT * FROM ai_summaries WHERE article_id = $1', [articleId]);
        if (rows.length > 0) return new AISummary(rows[0]);
      } catch (err) {
        // Fallback
      }
    }
    const item = mockDb.aiSummaries.find(s => s.article_id === articleId);
    return item ? new AISummary(item) : null;
  }

  async getSummaryByReportId(reportId) {
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT * FROM ai_summaries WHERE report_id = $1', [reportId]);
        if (rows.length > 0) return new AISummary(rows[0]);
      } catch (err) {
        // Fallback
      }
    }
    const item = mockDb.aiSummaries.find(s => s.report_id === reportId);
    return item ? new AISummary(item) : null;
  }

  async saveSummary(summary) {
    if (db.isOnline()) {
      try {
        const queryText = `
          INSERT INTO ai_summaries (id, article_id, report_id, summary_text, key_takeaways, risk_analysis, opportunities, important_numbers, market_impact, glossary, model_used, tokens_used)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          ON CONFLICT (article_id) DO UPDATE SET
            summary_text = EXCLUDED.summary_text,
            key_takeaways = EXCLUDED.key_takeaways,
            risk_analysis = EXCLUDED.risk_analysis,
            opportunities = EXCLUDED.opportunities,
            important_numbers = EXCLUDED.important_numbers,
            market_impact = EXCLUDED.market_impact,
            glossary = EXCLUDED.glossary,
            model_used = EXCLUDED.model_used,
            tokens_used = EXCLUDED.tokens_used
          RETURNING *;
        `;
        const params = [
          summary.id || require('crypto').randomUUID(),
          summary.article_id,
          summary.report_id,
          summary.summary_text,
          summary.key_takeaways,
          summary.risk_analysis,
          summary.opportunities,
          summary.important_numbers,
          summary.market_impact,
          JSON.stringify(summary.glossary),
          summary.model_used,
          summary.tokens_used
        ];
        const { rows } = await db.query(queryText, params);
        return new AISummary(rows[0]);
      } catch (err) {
        // Fallback
      }
    }

    // In-memory Save / Update
    const id = summary.id || require('crypto').randomUUID();
    const existingIndex = mockDb.aiSummaries.findIndex(s => 
      (summary.article_id && s.article_id === summary.article_id) ||
      (summary.report_id && s.report_id === summary.report_id)
    );

    const newSummary = { ...summary, id };
    if (existingIndex > -1) {
      mockDb.aiSummaries[existingIndex] = newSummary;
    } else {
      mockDb.aiSummaries.push(newSummary);
    }
    return new AISummary(newSummary);
  }
}

module.exports = new AISummaryRepository();
