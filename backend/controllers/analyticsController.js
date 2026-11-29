const asyncHandler = require('../utils/asyncHandler');
const analyticsService = require('../services/analyticsService');

const getOverview = asyncHandler(async (req, res) => {
  const overview = await analyticsService.getOverviewAnalytics({
    businessId: req.auth.businessId,
  });
  res.json({
    success: true,
    data: overview,
  });
});

const getSalesAnalytics = asyncHandler(async (req, res) => {
  const { days = 7 } = req.query;
  const data = await analyticsService.getSalesAnalytics({
    days,
    businessId: req.auth.businessId,
  });
  res.json({
    success: true,
    data,
  });
});

const getProductAnalytics = asyncHandler(async (req, res) => {
  const data = await analyticsService.getProductAnalytics({
    businessId: req.auth.businessId,
  });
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
