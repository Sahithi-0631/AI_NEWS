class Notification {
  constructor({ id, user_id, title, message, type, is_read, link_url, created_at }) {
    this.id = id;
    this.user_id = user_id;
    this.title = title;
    this.message = message;
    this.type = type || 'system'; // 'system', 'alert', 'summary', 'learning'
    this.is_read = is_read === undefined ? false : Boolean(is_read);
    this.link_url = link_url || '';
    this.created_at = created_at;
  }
}

class NotificationSettings {
  constructor({ daily_digest_email, daily_digest_push, breaking_news_email, breaking_news_push, company_alerts_email, company_alerts_push, watchlist_alerts_email, watchlist_alerts_push }) {
    this.daily_digest_email = daily_digest_email === undefined ? true : Boolean(daily_digest_email);
    this.daily_digest_push = daily_digest_push === undefined ? true : Boolean(daily_digest_push);
    this.breaking_news_email = breaking_news_email === undefined ? true : Boolean(breaking_news_email);
    this.breaking_news_push = breaking_news_push === undefined ? true : Boolean(breaking_news_push);
    this.company_alerts_email = company_alerts_email === undefined ? true : Boolean(company_alerts_email);
    this.company_alerts_push = company_alerts_push === undefined ? true : Boolean(company_alerts_push);
    this.watchlist_alerts_email = watchlist_alerts_email === undefined ? true : Boolean(watchlist_alerts_email);
    this.watchlist_alerts_push = watchlist_alerts_push === undefined ? true : Boolean(watchlist_alerts_push);
  }
}

module.exports = { Notification, NotificationSettings };
