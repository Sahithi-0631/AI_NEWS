const summaryRepo = require('../repositories/AISummaryRepository');
const articleRepo = require('../repositories/ArticleRepository');
const reportRepo = require('../repositories/ReportRepository');
const { AISummary } = require('../domain/AISummary');

class AISummaryUseCases {
  async getSummary(articleId, reportId) {
    if (articleId) {
      return await summaryRepo.getSummaryByArticleId(articleId);
    }
    if (reportId) {
      return await summaryRepo.getSummaryByReportId(reportId);
    }
    return null;
  }

  async regenerateSummary(articleId, reportId) {
    let title = 'Document';
    let textContent = '';

    if (articleId) {
      const art = await articleRepo.getArticleById(articleId);
      if (!art) throw new Error('Article not found');
      title = art.title;
      textContent = art.content;
    } else if (reportId) {
      const rep = await reportRepo.getReportById(reportId);
      if (!rep) throw new Error('Report not found');
      title = rep.file_name;
      textContent = rep.extracted_text;
    } else {
      throw new Error('Target id not specified');
    }

    // Generate fresh high-fidelity mock AI summary
    const timestamp = new Date().toLocaleTimeString();
    const summary = new AISummary({
      article_id: articleId || null,
      report_id: reportId || null,
      summary_text: `[Refreshed at ${timestamp}] This is a high-fidelity summary of "${title}". The document discusses core strategic shifts and macroeconomic variations.`,
      key_takeaways: [
        `Analysis regenerated dynamically at ${timestamp}`,
        `Identified main growth segments and volume expansion factors`,
        `Monitored execution efficiency and expense ratios`
      ],
      risk_analysis: `The core risks in "${title}" cover supply bottlenecks and regulatory compliance adjustments.`,
      opportunities: [
        'Geographical expansion into emerging APAC zones',
        'Technological stack transitions toward automated quantitative interfaces'
      ],
      important_numbers: [
        `Gross Margin: ${(70 + Math.random() * 8).toFixed(1)}%`,
        `EBITDA growth: +${(15 + Math.random() * 20).toFixed(1)}%`,
        `Compliance Score: ${(90 + Math.random() * 9).toFixed(1)}%`
      ],
      market_impact: Math.random() > 0.5 ? 'bullish' : 'neutral',
      glossary: {
        'EBITDA': 'Earnings Before Interest, Taxes, Depreciation, and Amortization.',
        'Compliance': 'Conforming to rule settings and regulations defined by central regulators.'
      },
      model_used: 'gemini-1.5-pro',
      tokens_used: Math.floor(1000 + Math.random() * 500)
    });

    return await summaryRepo.saveSummary(summary);
  }
}

module.exports = new AISummaryUseCases();
