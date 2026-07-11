class Article {
  constructor({ id, category_id, title, content, source_url, author, published_at, sentiment_score, sentiment_label }) {
    this.id = id;
    this.category_id = category_id;
    this.title = title;
    this.content = content;
    this.source_url = source_url;
    this.author = author;
    this.published_at = published_at;
    this.sentiment_score = parseFloat(sentiment_score || 0.0);
    this.sentiment_label = sentiment_label || 'neutral';
  }
}

class Category {
  constructor({ id, name, slug, description }) {
    this.id = id;
    this.name = name;
    this.slug = slug;
    this.description = description;
  }
}

module.exports = { Article, Category };
