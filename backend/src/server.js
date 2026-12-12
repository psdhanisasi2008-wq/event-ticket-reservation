import http from 'node:http';
import app from './app.js';
import { validateEnv, env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import logger from './utils/logger.js';

validateEnv();

const server = http.createServer(app);
let shuttingDown = false;

async function start() {
  try {
    await connectDatabase();
  } catch {
    if (env.nodeEnv === 'production') {
      logger.error('Database connection failed; refusing to start in production.');
      process.exitCode = 1;
      return;
    }
  }

  server.listen(env.port, () => {
    logger.info(`Server listening on port ${env.port}`);
  });
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info(`${signal} received; starting graceful shutdown`);
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });

  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

start();
