const dotenv = require('dotenv');

// Load .env only if present; startup never depends on a .env file
dotenv.config();

const allowedOriginsRaw = (process.env.ALLOWED_ORIGINS || process.env.CORS_ORIGIN || '').trim();
const allowedOrigins = allowedOriginsRaw
  ? allowedOriginsRaw
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  : [];

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  host: process.env.HOST || '0.0.0.0',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dukaanai',
  allowedOrigins,
  aiApiKey: (process.env.AI_API_KEY || '').trim(),
  aiProvider: (process.env.AI_PROVIDER || '').trim().toLowerCase(),
  aiModel: (process.env.AI_MODEL || '').trim(),
};

function isAiConfigured() {
  return Boolean(env.aiApiKey);
}

module.exports = { env, isAiConfigured };
