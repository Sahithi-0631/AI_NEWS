const { Pool } = require('pg');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  transports: [new winston.transports.Console()]
});

let pool = null;
let isConnected = false;

// Read config from env
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'ai_finance',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
};

if (process.env.DB_HOST) {
  try {
    pool = new Pool(dbConfig);
    // Simple verification check
    pool.query('SELECT NOW()', (err, res) => {
      if (err) {
        logger.warn(`Postgres pool could not connect. Running in local memory fallback mode. Reason: ${err.message}`);
      } else {
        logger.info(`Successfully established connection to PostgreSQL at ${dbConfig.host}:${dbConfig.port}`);
        isConnected = true;
      }
    });
  } catch (err) {
    logger.warn(`Failed to initialize Postgres pool: ${err.message}. Falling back to memory storage.`);
  }
} else {
  logger.info("No DB_HOST env variable specified. Server running in default In-Memory fallback database mode.");
}

module.exports = {
  query: (text, params) => {
    if (isConnected && pool) {
      return pool.query(text, params);
    }
    throw new Error('Database is offline, falling back to mock layers.');
  },
  isOnline: () => isConnected,
  getPool: () => pool
};
