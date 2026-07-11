const notificationRepo = require('../repositories/NotificationRepository');

class NotificationUseCases {
  async getNotifications(userId) {
    return await notificationRepo.getNotifications(userId);
  }

  async markAsRead(id) {
    return await notificationRepo.markAsRead(id);
  }

  async markAllAsRead(userId) {
    return await notificationRepo.markAllAsRead(userId);
  }

  async getSettings(userId) {
    return await notificationRepo.getSettings(userId);
  }

  async updateSettings(userId, settings) {
    return await notificationRepo.saveSettings(userId, settings);
  }

  async triggerTestNotification(userId) {
    const alertsList = [
      { title: 'SEBI Alert: Mutual Fund Inflow Rules', message: 'SEBI issued guidelines limiting mid-cap investments, impacting portfolio weights.', type: 'alert', link: '/news' },
      { title: 'Watchlist Alert: AAPL Price Movement', message: 'Apple Inc. (AAPL) dropped 1.1% in morning trading. Review notes for target accumulation points.', type: 'alert', link: '/watchlists' },
      { title: 'Daily Finance Digest Available', message: 'Your customized AI report covering the morning market open is ready for viewing.', type: 'summary', link: '/news' }
    ];

    const chosenAlert = alertsList[Math.floor(Math.random() * alertsList.length)];
    await notificationRepo.createNotification(
      userId,
      chosenAlert.title,
      chosenAlert.message,
      chosenAlert.type,
      chosenAlert.link
    );

    // Mock Email/Push dispatches logging in the Winston server logs
    console.log(`[ALERT TRIGGER] Dispatching Push Alert to user ${userId}: "${chosenAlert.title}"`);
    console.log(`[ALERT TRIGGER] Dispatching Email Alert to user ${userId}: "${chosenAlert.title}"`);

    return { success: true, notification: chosenAlert };
  }
}

module.exports = new NotificationUseCases();
