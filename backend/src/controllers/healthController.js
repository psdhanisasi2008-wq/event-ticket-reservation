import { getDatabaseStatus } from '../config/database.js';

export function getHealth(req, res) {
  const databaseStatus = getDatabaseStatus();
  const isHealthy = databaseStatus === 'connected';
  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    data: {
      apiStatus: 'ok',
      databaseStatus,
      timestamp: new Date().toISOString(),
    },
  });
}
