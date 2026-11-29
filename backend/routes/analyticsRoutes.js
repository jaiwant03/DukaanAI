const express = require('express');
const {
  getOverview,
  getSalesAnalytics,
  getProductAnalytics,
} = require('../controllers/analyticsController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/overview', getOverview);
router.get('/sales', getSalesAnalytics);
router.get('/products', getProductAnalytics);

module.exports = router;
