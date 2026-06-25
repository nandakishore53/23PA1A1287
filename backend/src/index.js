const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const config = require('./config');
const logger = require('./config/logger');
const socketService = require('./socket/socketService');
const setupWorker = require('./workers/notificationWorker');

const server = http.createServer(app);
socketService.init(server, config.cors.origin);
setupWorker();

server.listen(config.port, () => {
  logger.info(`Server listening on port ${config.port}`);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
});
