const { getDatabaseStatus } = require('../config/db');
const { getAiStatus } = require('../services/optionalAiService');
const Business = require('../models/Business');

async function getHealth(_req, res) {
  const db = getDatabaseStatus();
  let business = null;

  if (db.connected) {
    business = await Business.findOne().select('shopName isDemo currency').lean();
  }

  const statusCode = db.connected ? 200 : 503;

  res.status(statusCode).json({
    success: db.connected,
    status: db.connected ? 'ok' : 'degraded',
    service: 'dukaanai-backend',
    uptimeSeconds: Math.round(process.uptime()),
    database: db,
    business: business || null,
    ai: getAiStatus(),
    timestamp: new Date().toISOString(),
  });
}

module.exports = {
  getHealth,
};
