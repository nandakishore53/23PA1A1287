const notificationService = require('../services/notificationService');
const responseWrapper = require('../utils/responseWrapper');
const httpStatus = require('http-status');

class NotificationController {
  getNotifications = async (req, res, next) => {
    try {
      const { status, typeId, search, priority, limit, cursor } = req.query;
      const notifications = await notificationService.getNotifications({
        userId: req.user.id,
        status,
        typeId,
        search,
        priority,
        limit: parseInt(limit) || 10,
        cursor,
      });
      return responseWrapper(res, notifications, 'Notifications retrieved successfully');
    } catch (error) {
      next(error);
    }
  };

  getNotificationById = async (req, res, next) => {
    try {
      const notification = await notificationService.getNotificationById(req.params.id);
      return responseWrapper(res, notification);
    } catch (error) {
      next(error);
    }
  };

  createNotification = async (req, res, next) => {
    try {
      const notification = await notificationService.createNotification(req.body);
      
      // STAGE 2 & 7: Real-time integration
      const socketService = require('../socket/socketService');
      socketService.sendToUser(notification.userId, 'notification', notification);
      
      return responseWrapper(res, notification, 'Notification created', httpStatus.CREATED);
    } catch (error) {
      next(error);
    }
  };

  markAsRead = async (req, res, next) => {
    try {
      const notification = await notificationService.markAsRead(req.params.id);
      return responseWrapper(res, notification, 'Marked as read');
    } catch (error) {
      next(error);
    }
  };

  markAllRead = async (req, res, next) => {
    try {
      await notificationService.markAllRead(req.user.id);
      return responseWrapper(res, null, 'All marked as read');
    } catch (error) {
      next(error);
    }
  };

  deleteNotification = async (req, res, next) => {
    try {
      await notificationService.deleteNotification(req.params.id);
      return responseWrapper(res, null, 'Notification deleted');
    } catch (error) {
      next(error);
    }
  };

  getPriorityInbox = async (req, res, next) => {
    try {
      const { limit } = req.query;
      const notifications = await notificationService.getPriorityInbox(req.user.id, parseInt(limit) || 5);
      return responseWrapper(res, notifications);
    } catch (error) {
      next(error);
    }
  };

  getUnreadCount = async (req, res, next) => {
    try {
      const count = await notificationService.getUnreadCount(req.user.id);
      return responseWrapper(res, { count });
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new NotificationController();
