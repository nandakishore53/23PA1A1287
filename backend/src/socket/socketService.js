const { Server } = require('socket.io');
const logger = require('../config/logger');

class SocketService {
  constructor() {
    this.io = null;
  }

  init(server, corsOrigin) {
    this.io = new Server(server, {
      cors: {
        origin: corsOrigin,
        methods: ['GET', 'POST'],
      },
    });

    this.io.on('connection', (socket) => {
      const userId = socket.handshake.query.userId || 'user-default-uuid';
      logger.info(`User connected: ${userId} (Socket: ${socket.id})`);
      socket.join(userId);

      socket.on('disconnect', () => {
        logger.info(`User disconnected: ${socket.id}`);
      });
    });

    return this.io;
  }

  sendToUser(userId, event, data) {
    if (this.io) {
      this.io.to(userId).emit(event, data);
    }
  }

  broadcast(event, data) {
    if (this.io) {
      this.io.emit(event, data);
    }
  }
}

module.exports = new SocketService();
