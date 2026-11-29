const asyncHandler = require('../utils/asyncHandler');
const inventoryService = require('../services/inventoryService');

const getInventory = asyncHandler(async (req, res) => {
  const { search = '' } = req.query;
  const products = await inventoryService.listProducts({ search });
  res.json({
    success: true,
    data: products,
  });
});

const getLowStock = asyncHandler(async (_req, res) => {
  const products = await inventoryService.listProducts({ lowStockOnly: true });
  res.json({
    success: true,
    data: products,
  });
});

const getInventoryMovements = asyncHandler(async (req, res) => {
  const { productId = null, limit = 60 } = req.query;
  const movements = await inventoryService.listInventoryMovements({ productId, limit });
  res.json({
    success: true,
    data: movements,
  });
});

module.exports = {
  getInventory,
  getLowStock,
  getInventoryMovements,
};
