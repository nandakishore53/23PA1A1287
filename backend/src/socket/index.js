const logger = require('../config/logger');

const socketHandler = (io) => {
  io.on('connection', (socket) => {
    const userId = socket.handshake.query.userId || 'user-default-uuid';
    logger.info(`User connected: ${userId} (Socket: ${socket.id})`);

    socket.join(userId);

    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${socket.id}`);
    });
  });

  return {
    sendNotification: (userId, notification) => {
      io.to(userId).emit('notification', notification);
    },
    broadcastNotification: (notification) => {
      io.emit('notification', notification);
    }
  };
};

module.exports = socketHandler;
