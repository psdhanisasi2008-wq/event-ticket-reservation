import 'dotenv/config';

const toBoolean = (value, fallback = false) =>
  value === undefined ? fallback : ['true', '1', 'yes'].includes(String(value).toLowerCase());

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173',
  trustProxy: toBoolean(process.env.TRUST_PROXY),
};

export function validateEnv() {
  if (env.nodeEnv === 'production') {
    const required = [
      ['MONGO_URI', env.mongoUri],
      ['JWT_SECRET', env.jwtSecret],
      ['FRONTEND_URL', process.env.FRONTEND_URL || process.env.CLIENT_URL],
    ];
    const missing = required.filter(([, value]) => !value).map(([name]) => name);
    if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  if (!Number.isInteger(env.port) || env.port < 1 || env.port > 65535) {
    throw new Error('PORT must be a valid port number');
  }
}
