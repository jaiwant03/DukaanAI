const express = require('express');
const {
  getInventory,
  getLowStock,
  getInventoryMovements,
} = require('../controllers/inventoryController');

const router = express.Router();

router.get('/', getInventory);
router.get('/low-stock', getLowStock);
router.get('/movements', getInventoryMovements);

module.exports = router;
