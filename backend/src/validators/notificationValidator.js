const { z } = require('zod');

const createNotification = z.object({
  userId: z.string().uuid('Invalid User UUID'),
  typeId: z.string().uuid('Invalid Type UUID'),
  title: z.string().min(1, 'Title is required').max(100),
  message: z.string().min(1, 'Message is required').max(1000),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
});

const updateNotification = z.object({
  status: z.enum(['READ', 'UNREAD']).optional(),
});

module.exports = {
  createNotification,
  updateNotification,
};
