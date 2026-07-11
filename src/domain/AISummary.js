class AISummary {
  constructor({ id, article_id, report_id, summary_text, key_takeaways, risk_analysis, opportunities, important_numbers, market_impact, glossary, model_used, tokens_used }) {
    this.id = id;
    this.article_id = article_id;
    this.report_id = report_id;
    this.summary_text = summary_text;
    this.key_takeaways = key_takeaways || []; // String[]
    this.risk_analysis = risk_analysis || '';
    this.opportunities = opportunities || []; // String[]
    this.important_numbers = important_numbers || []; // String[]
    this.market_impact = market_impact || 'neutral'; // bullish, bearish, neutral
    this.glossary = glossary || {}; // JSON key-values (term: definition)
    this.model_used = model_used || 'gemini-1.5-pro';
    this.tokens_used = parseInt(tokens_used || 0);
  }
}

module.exports = { AISummary };
