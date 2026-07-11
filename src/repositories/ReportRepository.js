const db = require('./DatabaseConnection');
const mockDb = require('./MockDatabase');
const { UploadedReport } = require('../domain/Report');

class ReportRepository {
  async getReports(userId) {
    if (db.isOnline()) {
      try {
        const { rows } = await db.query(
          'SELECT * FROM uploaded_reports WHERE user_id = $1 ORDER BY created_at DESC',
          [userId]
        );
        return rows.map(r => new UploadedReport(r));
      } catch (err) {
        // Fallback
      }
    }
    const list = mockDb.uploadedReports.filter(r => r.user_id === userId);
    list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return list.map(r => new UploadedReport(r));
  }

  async getReportById(id) {
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT * FROM uploaded_reports WHERE id = $1', [id]);
        if (rows.length > 0) return new UploadedReport(rows[0]);
      } catch (err) {
        // Fallback
      }
    }
    const item = mockDb.uploadedReports.find(r => r.id === id);
    return item ? new UploadedReport(item) : null;
  }

  async saveReport(report) {
    const id = report.id || require('crypto').randomUUID();
    const now = new Date();
    if (db.isOnline()) {
      try {
        const queryText = `
          INSERT INTO uploaded_reports (id, user_id, file_name, file_url, file_size_bytes, mime_type, status, extracted_text, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          ON CONFLICT (id) DO UPDATE SET
            status = EXCLUDED.status,
            extracted_text = EXCLUDED.extracted_text,
            updated_at = EXCLUDED.updated_at
          RETURNING *;
        `;
        const { rows } = await db.query(queryText, [
          id,
          report.user_id,
          report.file_name,
          report.file_url,
          report.file_size_bytes,
          report.mime_type,
          report.status,
          report.extracted_text,
          report.created_at || now,
          now
        ]);
        return new UploadedReport(rows[0]);
      } catch (err) {
        // Fallback
      }
    }

    const existingIndex = mockDb.uploadedReports.findIndex(r => r.id === id);
    const newReport = { ...report, id, updated_at: now, created_at: report.created_at || now };
    if (existingIndex > -1) {
      mockDb.uploadedReports[existingIndex] = newReport;
    } else {
      mockDb.uploadedReports.push(newReport);
    }
    return new UploadedReport(newReport);
  }

  async deleteReport(id) {
    if (db.isOnline()) {
      try {
        await db.query('DELETE FROM uploaded_reports WHERE id = $1', [id]);
        return true;
      } catch (err) {
        // Fallback
      }
    }
    const index = mockDb.uploadedReports.findIndex(r => r.id === id);
    if (index > -1) {
      mockDb.uploadedReports.splice(index, 1);
      // Delete associated summary
      mockDb.aiSummaries = mockDb.aiSummaries.filter(s => s.report_id !== id);
      return true;
    }
    return false;
  }
}

module.exports = new ReportRepository();
