const reportRepo = require('../repositories/ReportRepository');
const summaryRepo = require('../repositories/AISummaryRepository');
const { UploadedReport } = require('../domain/Report');
const { AISummary } = require('../domain/AISummary');

class ReportUseCases {
  async getReportsList(userId) {
    return await reportRepo.getReports(userId);
  }

  async getReportAnalysis(id) {
    const report = await reportRepo.getReportById(id);
    if (!report) return null;

    const summary = await summaryRepo.getSummaryByReportId(id);
    return {
      report,
      analysis: summary
    };
  }

  async uploadReport(userId, { fileName, fileSize, mimeType, fileData }) {
    // 1. Create a pending report record
    const reportId = require('crypto').randomUUID();
    let report = new UploadedReport({
      id: reportId,
      user_id: userId,
      file_name: fileName,
      file_url: `/uploads/${fileName}`,
      file_size_bytes: fileSize,
      mime_type: mimeType,
      status: 'processing',
      extracted_text: `Total assets of ${fileName.split('.')[0]} rose 15% to $420B, driven by equity holdings. Total debt stabilized at $84B. Cash flow from operations was recorded at $94B.`,
      created_at: new Date()
    });

    await reportRepo.saveReport(report);

    // 2. Simulate background AI text extraction and analysis
    setTimeout(async () => {
      try {
        report.status = 'completed';
        await reportRepo.saveReport(report);

        // Generate and save the AI summary for the PDF
        const cleanName = fileName.replace('.pdf', '').replace(/_/g, ' ');
        const summary = new AISummary({
          id: require('crypto').randomUUID(),
          article_id: null,
          report_id: reportId,
          summary_text: `This report details the audited financial parameters of ${cleanName}. Performance indicates solid core revenue growth matching corporate expansion expectations.`,
          key_takeaways: [
            'Capital adequacy ratios are maintained above regulatory floors',
            'Strong operational cash flow support covers short term debt obligations',
            'Gross margins show resilience despite inflation pressures'
          ],
          risk_analysis: 'High dependency on single regional markets and vulnerability to interest rate increases.',
          opportunities: [
            'Strategic acquisitions in emerging tech segments',
            'Repayment of high cost debt to improve Net Interest Margin'
          ],
          important_numbers: [
            'Total Assets: $420B',
            'Total Debt: $84B',
            'Operating Cash Flow: $94B',
            'Asset growth: +15%'
          ],
          market_impact: 'bullish',
          glossary: {
            'Net Interest Margin': 'The difference between the interest income generated and the amount of interest paid out to lenders.',
            'Capital Adequacy': 'The amount of capital a bank or financial institution has to hold as a safety buffer.'
          },
          model_used: 'gemini-1.5-pro',
          tokens_used: 1480
        });

        await summaryRepo.saveSummary(summary);
      } catch (err) {
        report.status = 'failed';
        await reportRepo.saveReport(report);
      }
    }, 1500); // 1.5 seconds mock delay

    return report;
  }

  async compareReports(id1, id2) {
    const r1 = await this.getReportAnalysis(id1);
    const r2 = await this.getReportAnalysis(id2);

    if (!r1 || !r2) throw new Error('One or both reports could not be found');

    return {
      report1: {
        id: r1.report.id,
        name: r1.report.file_name,
        revenue: r1.analysis ? r1.analysis.important_numbers.find(n => n.includes('Revenue') || n.includes('Asset')) || 'N/A' : 'N/A',
        profit: r1.analysis ? r1.analysis.important_numbers.find(n => n.includes('Profit') || n.includes('EBITDA')) || 'N/A' : 'N/A',
        cash_flow: r1.analysis ? r1.analysis.important_numbers.find(n => n.includes('Cash Flow') || n.includes('Cash')) || 'N/A' : 'N/A',
        debt: r1.analysis ? r1.analysis.important_numbers.find(n => n.includes('Debt') || n.includes('Liabilities')) || 'N/A' : 'N/A',
        takeaways: r1.analysis ? r1.analysis.key_takeaways : [],
        risks: r1.analysis ? r1.analysis.risk_analysis : '',
        market_impact: r1.analysis ? r1.analysis.market_impact : 'neutral'
      },
      report2: {
        id: r2.report.id,
        name: r2.report.file_name,
        revenue: r2.analysis ? r2.analysis.important_numbers.find(n => n.includes('Revenue') || n.includes('Asset')) || 'N/A' : 'N/A',
        profit: r2.analysis ? r2.analysis.important_numbers.find(n => n.includes('Profit') || n.includes('EBITDA')) || 'N/A' : 'N/A',
        cash_flow: r2.analysis ? r2.analysis.important_numbers.find(n => n.includes('Cash Flow') || n.includes('Cash')) || 'N/A' : 'N/A',
        debt: r2.analysis ? r2.analysis.important_numbers.find(n => n.includes('Debt') || n.includes('Liabilities')) || 'N/A' : 'N/A',
        takeaways: r2.analysis ? r2.analysis.key_takeaways : [],
        risks: r2.analysis ? r2.analysis.risk_analysis : '',
        market_impact: r2.analysis ? r2.analysis.market_impact : 'neutral'
      }
    };
  }

  async deleteReport(id) {
    return await reportRepo.deleteReport(id);
  }
}

module.exports = new ReportUseCases();
