const express = require('express');
const {
  getInventory,
  getLowStock,
  getInventoryMovements,
} = require('../controllers/inventoryController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', getInventory);
router.get('/low-stock', getLowStock);
router.get('/movements', getInventoryMovements);

module.exports = router;
