const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const httpStatus = require('http-status');
const config = require('./config');
const { httpLogStream } = require('./config/logger');
const notificationRoutes = require('./routes/notificationRoutes');
const errorHandler = require('./middlewares/errorHandler');
const ApiError = require('./utils/ApiError');
const logger = require('./config/logger');

const app = express();

// Security and compression
app.use(helmet());
app.use(cors({ origin: config.cors.origin }));
app.use(compression());

// Logging
app.use(morgan('combined', { stream: { write: (message) => logger.info(message.trim()) } }));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

// API Routes
app.use('/api/v1/notifications', notificationRoutes);

// 404 handler
app.use((req, res, next) => {
  next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
});

// Error handling
app.use(errorHandler);

module.exports = app;
