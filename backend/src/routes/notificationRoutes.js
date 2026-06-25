const express = require('express');
const notificationController = require('../controllers/notificationController');
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const notificationValidator = require('../validators/notificationValidator');

const router = express.Router();

router.use(auth); // Protect all routes in this router

router.get('/', notificationController.getNotifications);
router.get('/priority', notificationController.getPriorityInbox);
router.get('/unread-count', notificationController.getUnreadCount);
router.get('/:id', notificationController.getNotificationById);

router.post(
  '/', 
  validate(notificationValidator.createNotification), 
  notificationController.createNotification
);

router.put('/read-all', notificationController.markAllRead);
router.put('/:id/read', notificationController.markAsRead);

router.delete('/:id', notificationController.deleteNotification);

module.exports = router;
