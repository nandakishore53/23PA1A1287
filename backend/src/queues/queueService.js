const { Queue } = require('bullmq');
const config = require('../config');
const logger = require('../config/logger');

let notificationQueue;

try {
  notificationQueue = new Queue('notifications', {
    connection: {
      url: config.redis.url,
      // Suppress errors if Redis is missing to allow the app to run
      maxRetriesPerRequest: null,
    }
  });

  notificationQueue.on('error', (err) => {
    logger.warn(`Redis/Queue error (Continuing in mock mode): ${err.message}`);
  });
} catch (error) {
  logger.warn(`Failed to initialize BullMQ (Redis missing). Background jobs will be skipped.`);
  // Mock queue implementation if needed
  notificationQueue = {
    add: async (name, data) => { 
      logger.info(`[MOCK QUEUE] Adding job ${name}: ${JSON.stringify(data)}`);
      return { id: 'mock-job-id' };
    }
  };
}

module.exports = notificationQueue;
