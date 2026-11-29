const asyncHandler = require('../utils/asyncHandler');
const inventoryService = require('../services/inventoryService');

const getProducts = asyncHandler(async (req, res) => {
  const { search = '', lowStock = '' } = req.query;
  const products = await inventoryService.listProducts({
    search,
    lowStockOnly: lowStock === 'true',
    businessId: req.auth.businessId,
  });
  res.json({ success: true, data: products });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await inventoryService.createProduct(req.body, {
    businessId: req.auth.businessId,
  });
  res.status(201).json({
    success: true,
    message: `Product "${product.productName}" added to inventory.`,
    data: product,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await inventoryService.updateProduct(req.params.id, req.body, {
    businessId: req.auth.businessId,
  });
  res.json({
    success: true,
    message: `Product "${product.productName}" updated.`,
    data: product,
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await inventoryService.deleteProduct(req.params.id, {
    businessId: req.auth.businessId,
  });
  res.json({
    success: true,
    message: `Product "${product.productName}" deleted.`,
    data: product,
  });
});

module.exports = {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
