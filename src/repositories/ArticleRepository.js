const db = require('./DatabaseConnection');
const mockDb = require('./MockDatabase');
const { Article, Category } = require('../domain/Article');

class ArticleRepository {
  async getCategories() {
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT * FROM categories');
        return rows.map(r => new Category(r));
      } catch (err) {
        // Fallback on query error
      }
    }
    return mockDb.categories.map(c => new Category(c));
  }

  async getArticles({ categoryId, search, sentiment, date, limit = 10, offset = 0 }) {
    if (db.isOnline()) {
      try {
        let queryText = 'SELECT * FROM articles WHERE 1=1';
        const params = [];
        let index = 1;

        if (categoryId) {
          queryText += ` AND category_id = $${index++}`;
          params.push(categoryId);
        }
        if (search) {
          queryText += ` AND (title ILIKE $${index} OR content ILIKE $${index})`;
          params.push(`%${search}%`);
          index++;
        }
        if (sentiment) {
          queryText += ` AND sentiment_label = $${index++}`;
          params.push(sentiment);
        }
        if (date) {
          queryText += ` AND DATE(published_at) = $${index++}`;
          params.push(date);
        }

        queryText += ` ORDER BY published_at DESC LIMIT $${index++} OFFSET $${index++}`;
        params.push(limit, offset);

        const { rows } = await db.query(queryText, params);
        return rows.map(r => new Article(r));
      } catch (err) {
        // Fallback
      }
    }

    // In-Memory Filter logic
    let results = [...mockDb.articles];
    if (categoryId) {
      results = results.filter(a => a.category_id === categoryId);
    }
    if (search) {
      const s = search.toLowerCase();
      results = results.filter(a => a.title.toLowerCase().includes(s) || a.content.toLowerCase().includes(s));
    }
    if (sentiment) {
      results = results.filter(a => a.sentiment_label === sentiment);
    }
    if (date) {
      results = results.filter(a => {
        const publishedDate = new Date(a.published_at).toISOString().split('T')[0];
        return publishedDate === date;
      });
    }

    // Sort and Paginate
    results.sort((a, b) => new Date(b.published_at) - new Date(a.published_at));
    return results.slice(offset, offset + limit).map(r => new Article(r));
  }

  async getArticleById(id) {
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT * FROM articles WHERE id = $1', [id]);
        if (rows.length > 0) return new Article(rows[0]);
      } catch (err) {
        // Fallback
      }
    }
    const item = mockDb.articles.find(a => a.id === id);
    return item ? new Article(item) : null;
  }
}

module.exports = new ArticleRepository();
