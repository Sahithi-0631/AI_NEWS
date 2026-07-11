const db = require('./DatabaseConnection');
const mockDb = require('./MockDatabase');
const { Notification, NotificationSettings } = require('../domain/Notification');

class NotificationRepository {
  async getNotifications(userId) {
    if (db.isOnline()) {
      try {
        const { rows } = await db.query(
          'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC',
          [userId]
        );
        return rows.map(r => new Notification(r));
      } catch (err) {
        // Fallback
      }
    }
    const list = mockDb.notifications.filter(n => n.user_id === userId);
    list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return list.map(n => new Notification(n));
  }

  async markAsRead(id) {
    if (db.isOnline()) {
      try {
        await db.query('UPDATE notifications SET is_read = TRUE WHERE id = $1', [id]);
        return true;
      } catch (err) {
        // Fallback
      }
    }

    const item = mockDb.notifications.find(n => n.id === id);
    if (item) {
      item.is_read = true;
      return true;
    }
    return false;
  }

  async markAllAsRead(userId) {
    if (db.isOnline()) {
      try {
        await db.query('UPDATE notifications SET is_read = TRUE WHERE user_id = $1', [userId]);
        return true;
      } catch (err) {
        // Fallback
      }
    }

    mockDb.notifications.forEach(n => {
      if (n.user_id === userId) {
        n.is_read = true;
      }
    });
    return true;
  }

  async getSettings(userId) {
    if (db.isOnline()) {
      try {
        const { rows } = await db.query('SELECT * FROM user_preferences WHERE user_id = $1', [userId]);
        if (rows.length > 0) {
          const r = rows[0];
          return new NotificationSettings({
            daily_digest_email: r.daily_digest_email,
            daily_digest_push: r.daily_digest_push,
            breaking_news_email: r.breaking_news_email,
            breaking_news_push: r.breaking_news_push,
            company_alerts_email: r.company_alerts_email,
            company_alerts_push: r.company_alerts_push,
            watchlist_alerts_email: r.watchlist_alerts_email,
            watchlist_alerts_push: r.watchlist_alerts_push
          });
        }
      } catch (err) {
        // Fallback
      }
    }

    const pref = mockDb.preferences.find(p => p.user_id === userId);
    return new NotificationSettings(pref || {});
  }

  async saveSettings(userId, settings) {
    if (db.isOnline()) {
      try {
        const queryText = `
          UPDATE user_preferences 
          SET 
            daily_digest_email = $1, daily_digest_push = $2,
            breaking_news_email = $3, breaking_news_push = $4,
            company_alerts_email = $5, company_alerts_push = $6,
            watchlist_alerts_email = $7, watchlist_alerts_push = $8
          WHERE user_id = $9;
        `;
        const params = [
          settings.daily_digest_email, settings.daily_digest_push,
          settings.breaking_news_email, settings.breaking_news_push,
          settings.company_alerts_email, settings.company_alerts_push,
          settings.watchlist_alerts_email, settings.watchlist_alerts_push,
          userId
        ];
        await db.query(queryText, params);
        return settings;
      } catch (err) {
        // Fallback
      }
    }

    const idx = mockDb.preferences.findIndex(p => p.user_id === userId);
    const newPref = {
      ...(idx > -1 ? mockDb.preferences[idx] : { user_id: userId }),
      ...settings
    };

    if (idx > -1) {
      mockDb.preferences[idx] = newPref;
    } else {
      mockDb.preferences.push(newPref);
    }
    return new NotificationSettings(newPref);
  }

  async createNotification(userId, title, message, type = 'system', linkUrl = '') {
    const id = require('crypto').randomUUID();
    const now = new Date();
    if (db.isOnline()) {
      try {
        await db.query(
          'INSERT INTO notifications (id, user_id, title, message, type, is_read, link_url, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
          [id, userId, title, message, type, false, linkUrl, now]
        );
        return;
      } catch (err) {
        // Fallback
      }
    }

    mockDb.notifications.unshift({ id, user_id: userId, title, message, type, is_read: false, link_url: linkUrl, created_at: now });
  }
}

module.exports = new NotificationRepository();
