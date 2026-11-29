const express = require('express');
const {
  previewSale,
  confirmSale,
  getSales,
  getSaleById,
} = require('../controllers/saleController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireBodyFields } = require('../middleware/validateRequest');

const router = express.Router();

router.use(requireAuth);

router.post('/preview', requireBodyFields(['items']), previewSale);
router.post('/confirm', requireBodyFields(['items']), confirmSale);
router.get('/', getSales);
router.get('/:id', getSaleById);

module.exports = router;
