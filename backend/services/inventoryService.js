const Product = require('../models/Product');
const Business = require('../models/Business');
const InventoryMovement = require('../models/InventoryMovement');
const AppError = require('../utils/apiError');

function getStockStatus(product) {
  if (product.availableStock <= 0) return 'OUT_OF_STOCK';
  if (product.availableStock <= product.reorderThreshold) return 'LOW_STOCK';
  return 'IN_STOCK';
}

function serializeProduct(productDoc) {
  const obj = typeof productDoc.toObject === 'function' ? productDoc.toObject() : { ...productDoc };
  return {
    ...obj,
    stockStatus: getStockStatus(obj),
    isLowStock: obj.availableStock <= obj.reorderThreshold,
  };
}

async function getPrimaryBusiness(businessId = null) {
  const business = businessId
    ? await Business.findById(businessId)
    : await Business.findOne().sort({ createdAt: 1 });
  if (!business) {
    throw new AppError('Business record has not been initialized.', 500, 'BUSINESS_NOT_INITIALIZED');
  }
  return business;
}

async function listProducts({ search = '', lowStockOnly = false, businessId = null } = {}) {
  const business = await getPrimaryBusiness(businessId);
  const filter = { businessId: business._id };

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { productName: { $regex: escaped, $options: 'i' } },
      { category: { $regex: escaped, $options: 'i' } },
    ];
  }

  const products = await Product.find(filter).sort({ productName: 1 }).lean();
  let serialized = products.map(serializeProduct);

  if (lowStockOnly) {
    serialized = serialized.filter((p) => p.isLowStock);
  }

  return serialized;
}

async function createProduct(payload, { businessId = null } = {}) {
  const business = await getPrimaryBusiness(businessId);
  const sellingPrice = Number(payload.sellingPrice);
  const purchaseCost = Number(payload.purchaseCost);
  const availableStock = Number(payload.availableStock ?? 0);
  const reorderThreshold = Number(payload.reorderThreshold ?? 10);

  if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
    throw new AppError('Selling price must be a non-negative number.', 400, 'INVALID_PRICE');
  }
  if (!Number.isFinite(purchaseCost) || purchaseCost < 0) {
    throw new AppError('Purchase cost must be a non-negative number.', 400, 'INVALID_COST');
  }
  if (!Number.isFinite(availableStock) || availableStock < 0) {
    throw new AppError('Available stock must be zero or greater.', 400, 'INVALID_STOCK');
  }
  if (!Number.isFinite(reorderThreshold) || reorderThreshold < 0) {
    throw new AppError('Reorder threshold must be zero or greater.', 400, 'INVALID_THRESHOLD');
  }

  const product = await Product.create({
    businessId: business._id,
    productName: String(payload.productName).trim(),
    category: payload.category ? String(payload.category).trim() : 'Groceries',
    sellingPrice,
    purchaseCost,
    availableStock,
    unit: payload.unit ? String(payload.unit).trim() : 'units',
    reorderThreshold,
  });

  if (availableStock > 0) {
    await InventoryMovement.create({
      productId: product._id,
      productName: product.productName,
      businessId: business._id,
      movementType: 'INITIAL',
      previousStock: 0,
      quantityChanged: availableStock,
      updatedStock: availableStock,
      note: 'Product created with opening stock',
    });
  }

  return serializeProduct(product);
}

async function updateProduct(productId, payload, { businessId = null } = {}) {
  const filter = { _id: productId };
  if (businessId) filter.businessId = businessId;
  const existing = await Product.findOne(filter);
  if (!existing) {
    throw new AppError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }

  const previousStock = existing.availableStock;
  const fields = ['productName', 'category', 'unit'];
  for (const field of fields) {
    if (payload[field] !== undefined) {
      existing[field] = String(payload[field]).trim();
    }
  }

  const numericFields = ['sellingPrice', 'purchaseCost', 'availableStock', 'reorderThreshold'];
  for (const field of numericFields) {
    if (payload[field] !== undefined) {
      const value = Number(payload[field]);
      if (!Number.isFinite(value) || value < 0) {
        throw new AppError(`${field} must be a non-negative number.`, 400, 'INVALID_NUMERIC_VALUE');
      }
      existing[field] = value;
    }
  }

  await existing.save();

  if (existing.availableStock !== previousStock) {
    const diff = existing.availableStock - previousStock;
    await InventoryMovement.create({
      productId: existing._id,
      productName: existing.productName,
      businessId: existing.businessId,
      movementType: diff > 0 ? 'RESTOCK' : 'ADJUSTMENT',
      previousStock,
      quantityChanged: diff,
      updatedStock: existing.availableStock,
      note: payload.note ? String(payload.note).trim() : 'Manual inventory update',
    });
  }

  return serializeProduct(existing);
}

async function deleteProduct(productId, { businessId = null } = {}) {
  const filter = { _id: productId };
  if (businessId) filter.businessId = businessId;
  const deleted = await Product.findOneAndDelete(filter);
  if (!deleted) {
    throw new AppError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }
  return serializeProduct(deleted);
}

async function listInventoryMovements({ productId = null, limit = 50, businessId = null } = {}) {
  const business = await getPrimaryBusiness(businessId);
  const filter = { businessId: business._id };
  if (productId) {
    filter.productId = productId;
  }

  return InventoryMovement.find(filter)
    .sort({ timestamp: -1 })
    .limit(Math.min(Number(limit) || 50, 200))
    .lean();
}

module.exports = {
  getStockStatus,
  serializeProduct,
  getPrimaryBusiness,
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  listInventoryMovements,
};
