const asyncHandler = require('../utils/asyncHandler');
const inventoryService = require('../services/inventoryService');

const getInventory = asyncHandler(async (req, res) => {
  const { search = '' } = req.query;
  const products = await inventoryService.listProducts({
    search,
    businessId: req.auth.businessId,
  });
  res.json({
    success: true,
    data: products,
  });
});

const getLowStock = asyncHandler(async (req, res) => {
  const products = await inventoryService.listProducts({
    lowStockOnly: true,
    businessId: req.auth.businessId,
  });
  res.json({
    success: true,
    data: products,
  });
});

const getInventoryMovements = asyncHandler(async (req, res) => {
  const { productId = null, limit = 60 } = req.query;
  const movements = await inventoryService.listInventoryMovements({
    productId,
    limit,
    businessId: req.auth.businessId,
  });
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
