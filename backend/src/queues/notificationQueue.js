const { Queue } = require('bullmq');
const config = require('../config');

const notificationQueue = new Queue('notifications', {
  connection: {
    url: config.redis.url,
  },
});

module.exports = notificationQueue;
