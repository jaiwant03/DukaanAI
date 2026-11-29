const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { env } = require('./config/env');
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/authRoutes');
const conversationRoutes = require('./routes/conversationRoutes');
const productRoutes = require('./routes/productRoutes');
const saleRoutes = require('./routes/saleRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const assistantRoutes = require('./routes/assistantRoutes');
const businessRoutes = require('./routes/businessRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function isOriginAllowed(origin, allowedList) {
  if (!origin || allowedList.length === 0) return true;
  const normalizedOrigin = origin.replace(/\/+$/, '');
  return allowedList.some((allowed) => {
    if (allowed === '*') return true;
    if (allowed.startsWith('https://*.')) {
      const suffix = allowed.slice('https://*'.length);
      return normalizedOrigin.startsWith('https://') && normalizedOrigin.endsWith(suffix);
    }
    return normalizedOrigin === allowed;
  });
}

function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(
    cors({
      origin(origin, callback) {
        if (isOriginAllowed(origin, env.allowedOrigins)) {
          return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} is not allowed by CORS policy.`));
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      service: 'dukaanai-backend',
      status: 'running',
      health: '/api/health',
    });
  });

  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/conversations', conversationRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/sales', saleRoutes);
  app.use('/api/inventory', inventoryRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/assistant', assistantRoutes);
  app.use('/api/business', businessRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
