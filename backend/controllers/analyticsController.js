const asyncHandler = require('../utils/asyncHandler');
const analyticsService = require('../services/analyticsService');

const getOverview = asyncHandler(async (_req, res) => {
  const overview = await analyticsService.getOverviewAnalytics();
  res.json({
    success: true,
    data: overview,
  });
});

const getSalesAnalytics = asyncHandler(async (req, res) => {
  const { days = 7 } = req.query;
  const data = await analyticsService.getSalesAnalytics({ days });
  res.json({
    success: true,
    data,
  });
});

const getProductAnalytics = asyncHandler(async (_req, res) => {
  const data = await analyticsService.getProductAnalytics();
  res.json({
    success: true,
    data,
  });
});

module.exports = {
  getOverview,
  getSalesAnalytics,
  getProductAnalytics,
};
