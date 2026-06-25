const { Worker } = require('bullmq');
const config = require('../config');
const notificationRepository = require('../repositories/notificationRepository');
const logger = require('../config/logger');
const socketService = require('../socket/socketService');

const setupWorker = () => {
  try {
    const worker = new Worker('notifications', async (job) => {
      const { type, data } = job.data;
      logger.info(`Processing job ${job.id} of type ${type}`);

      if (type === 'broadcast') {
        // In a real high-volume scenario, this would be a paginated stream of 50k users
        // For the current assignment, we use the default mock user
        const users = [{ id: 'user-default-uuid' }]; 
        
        for (const user of users) {
          const notif = await notificationRepository.create({
            userId: user.id,
            typeId: data.typeId,
            title: data.title,
            message: data.message,
            priority: data.priority || 'MEDIUM',
          });
          
          socketService.sendToUser(user.id, 'notification', notif);
        }
      }
    }, {
      connection: {
        url: config.redis.url,
        maxRetriesPerRequest: null,
      },
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
    });

    worker.on('error', (err) => {
      logger.warn(`Worker Redis connection failed (Continuing without Redis): ${err.message}`);
    });

    worker.on('failed', (job, err) => {
      logger.error(`Job ${job.id} failed: ${err.message}`);
    });

    return worker;
  } catch (error) {
    logger.warn(`Could not start worker (Redis missing): ${error.message}`);
    return null;
  }
};

module.exports = setupWorker;
