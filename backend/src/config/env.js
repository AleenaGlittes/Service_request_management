const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const requiredVars = ['JWT_SECRET'];

const getEnv = () => {
  const nodeEnv = process.env.NODE_ENV || 'development';

  if (nodeEnv !== 'test') {
    requiredVars.push('MONGO_URI');
  }

  const missing = requiredVars.filter((key) => !process.env[key]);
  if (missing.length > 0 && nodeEnv !== 'test') {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  return Object.freeze({
    PORT: Number(process.env.PORT) || 5000,
    MONGO_URI: process.env.MONGO_URI || '',
    JWT_SECRET: process.env.JWT_SECRET || '',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
    NODE_ENV: nodeEnv,
    FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
    IS_PRODUCTION: nodeEnv === 'production',
  });
};

module.exports = getEnv;
