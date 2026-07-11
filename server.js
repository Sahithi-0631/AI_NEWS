const express = require('express');
const cors = require('cors');
const fileUpload = require('express-fileupload');
const path = require('path');
const winston = require('winston');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Initialize logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message }) => {
      return `[${timestamp}] [${level.toUpperCase()}]: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/server.log' })
  ]
});

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and payloads parsers
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(fileUpload({ createParentPath: true }));

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} request to URL: ${req.originalUrl}`);
  next();
});

// Import and register the controllers router
const router = require('./src/controllers/NewsController');
app.use('/api', router);

// Serve static assets from public/ folder
app.use(express.static(path.join(__dirname, 'public')));

// Fallback HTML routing for Single Page Application
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  logger.error(`Unhandle Exception: ${err.message}\n${err.stack}`);
  res.status(500).json({
    success: false,
    error: 'Internal Server Error',
    message: err.message
  });
});

// Start listening if not running inside test runner context
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    logger.info(`Server successfully started on http://localhost:${PORT}`);
  });
}

module.exports = app; // Export for API testing
