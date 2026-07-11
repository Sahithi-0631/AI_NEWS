const articleRepo = require('../repositories/ArticleRepository');
const db = require('../repositories/DatabaseConnection');
const mockDb = require('../repositories/MockDatabase');

class NewsUseCases {
  async getCategories() {
    return await articleRepo.getCategories();
  }

  async getNewsFeed({ categoryId, search, sentiment, date, limit, offset, userId }) {
    const articles = await articleRepo.getArticles({ categoryId, search, sentiment, date, limit, offset });
    
    // For each article, check if it is bookmarked by this user
    let bookmarkedIds = new Set();
    if (userId) {
      if (db.isOnline()) {
        try {
          const { rows } = await db.query('SELECT article_id FROM bookmarks WHERE user_id = $1 AND article_id IS NOT NULL', [userId]);
          bookmarkedIds = new Set(rows.map(r => r.article_id));
        } catch (err) {}
      } else {
        bookmarkedIds = new Set(
          mockDb.bookmarks.filter(b => b.user_id === userId && b.article_id !== null).map(b => b.article_id)
        );
      }
    }

    return articles.map(art => ({
      ...art,
      is_bookmarked: bookmarkedIds.has(art.id)
    }));
  }

  async getArticleDetails(id, userId) {
    const article = await articleRepo.getArticleById(id);
    if (!article) return null;

    let is_bookmarked = false;
    if (userId) {
      if (db.isOnline()) {
        try {
          const { rows } = await db.query('SELECT 1 FROM bookmarks WHERE user_id = $1 AND article_id = $2', [userId, id]);
          is_bookmarked = rows.length > 0;
        } catch (err) {}
      } else {
        is_bookmarked = mockDb.bookmarks.some(b => b.user_id === userId && b.article_id === id);
      }
    }

    return {
      ...article,
      is_bookmarked
    };
  }

  async toggleBookmark(userId, { articleId, reportId }) {
    if (db.isOnline()) {
      try {
        const checkQuery = articleId 
          ? 'SELECT id FROM bookmarks WHERE user_id = $1 AND article_id = $2'
          : 'SELECT id FROM bookmarks WHERE user_id = $1 AND report_id = $2';
        const targetVal = articleId || reportId;
        const { rows } = await db.query(checkQuery, [userId, targetVal]);

        if (rows.length > 0) {
          // Remove bookmark
          const deleteQuery = articleId
            ? 'DELETE FROM bookmarks WHERE user_id = $1 AND article_id = $2'
            : 'DELETE FROM bookmarks WHERE user_id = $1 AND report_id = $2';
          await db.query(deleteQuery, [userId, targetVal]);
          return { bookmarked: false };
        } else {
          // Add bookmark
          const insertQuery = articleId
            ? 'INSERT INTO bookmarks (id, user_id, article_id, report_id) VALUES ($1, $2, $3, NULL)'
            : 'INSERT INTO bookmarks (id, user_id, article_id, report_id) VALUES ($1, $2, NULL, $3)';
          await db.query(insertQuery, [require('crypto').randomUUID(), userId, targetVal]);
          return { bookmarked: true };
        }
      } catch (err) {}
    }

    // In-memory toggle
    const targetVal = articleId || reportId;
    const existingIndex = mockDb.bookmarks.findIndex(b => 
      b.user_id === userId && 
      ((articleId && b.article_id === articleId) || (reportId && b.report_id === reportId))
    );

    if (existingIndex > -1) {
      mockDb.bookmarks.splice(existingIndex, 1);
      return { bookmarked: false };
    } else {
      mockDb.bookmarks.push({
        id: require('crypto').randomUUID(),
        user_id: userId,
        article_id: articleId || null,
        report_id: reportId || null,
        created_at: new Date()
      });
      return { bookmarked: true };
    }
  }

  async getBookmarkedArticles(userId) {
    let bookmarkedIds = [];
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT article_id FROM bookmarks WHERE user_id = $1 AND article_id IS NOT NULL', [userId]);
        bookmarkedIds = rows.map(r => r.article_id);
      } catch (err) {}
    } else {
      bookmarkedIds = mockDb.bookmarks
        .filter(b => b.user_id === userId && b.article_id !== null)
        .map(b => b.article_id);
    }

    const list = [];
    for (const artId of bookmarkedIds) {
      const art = await articleRepo.getArticleById(artId);
      if (art) {
        list.push({ ...art, is_bookmarked: true });
      }
    }
    return list;
  }
}

module.exports = new NewsUseCases();
