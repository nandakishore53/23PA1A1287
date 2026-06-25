const notificationRepository = require('../repositories/notificationRepository.mock');
const ApiError = require('../utils/ApiError');
const httpStatus = require('http-status');

class NotificationService {
  async getNotifications(filters) {
    return notificationRepository.findAll(filters);
  }

  async getNotificationById(id) {
    const notification = await notificationRepository.findById(id);
    if (!notification) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Notification not found');
    }
    return notification;
  }

  async createNotification(data) {
    // Business logic: perhaps validate user exists, etc.
    return notificationRepository.create(data);
  }

  async markAsRead(id) {
    const notification = await this.getNotificationById(id);
    return notificationRepository.update(id, {
      status: 'READ',
      readAt: new Date(),
    });
  }

  async markAllRead(userId) {
    return notificationRepository.markAllAsRead(userId);
  }

  async deleteNotification(id) {
    await this.getNotificationById(id);
    return notificationRepository.delete(id);
  }

  async getPriorityInbox(userId, limit) {
    return notificationRepository.findPriorityTopN(userId, limit);
  }

  async getUnreadCount(userId) {
    return notificationRepository.countUnread(userId);
  }
}

module.exports = new NotificationService();
