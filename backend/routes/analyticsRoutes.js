const express = require('express');
const {
  getOverview,
  getSalesAnalytics,
  getProductAnalytics,
} = require('../controllers/analyticsController');

const router = express.Router();

router.get('/overview', getOverview);
router.get('/sales', getSalesAnalytics);
router.get('/products', getProductAnalytics);

module.exports = router;
