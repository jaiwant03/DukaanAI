const crypto = require('crypto');
const Product = require('../models/Product');
const Sale = require('../models/Sale');
const InventoryMovement = require('../models/InventoryMovement');
const AppError = require('../utils/apiError');
const { getPrimaryBusiness } = require('./inventoryService');
const { calculateSaleBreakdown, buildSpokenSaleConfirmation } = require('./salesCalculator');

function generateTransactionId() {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TXN-${datePart}-${randomPart}`;
}

/**
 * Generates an authoritative sale preview without modifying inventory or creating a Sale.
 */
async function createSalePreview({ items, spokenCommand = '', inputSource = 'text', businessId = null }) {
  const business = await getPrimaryBusiness(businessId);
  const productIds = items.map((item) => item.productId);
  const dbProducts = await Product.find({
    _id: { $in: productIds },
    businessId: business._id,
  }).lean();

  const breakdown = calculateSaleBreakdown(items, dbProducts);
  const idempotencyKey = crypto.randomUUID();

  return {
    previewToken: idempotencyKey,
    idempotencyKey,
    businessName: business.shopName,
    currencySymbol: business.currencySymbol || '₹',
    spokenCommand,
    inputSource,
    ...breakdown,
    confirmationPrompt: 'Would you like me to record this sale?',
  };
}

/**
 * Confirms and persists a sale atomically with stock deduction,
 * inventory movement tracking, duplicate protection, and compensating rollback.
 */
async function confirmSale({
  items,
  idempotencyKey,
  spokenCommand = '',
  inputSource = 'text',
  businessId = null,
}) {
  const business = await getPrimaryBusiness(businessId);
  const safeIdempotencyKey = idempotencyKey ? String(idempotencyKey).trim() : null;

  if (safeIdempotencyKey) {
    const existingSale = await Sale.findOne({ idempotencyKey: safeIdempotencyKey }).lean();
    if (existingSale) {
      throw new AppError(
        'This transaction has already been confirmed and recorded.',
        409,
        'DUPLICATE_CONFIRMATION',
        { existingTransactionId: existingSale.transactionId, sale: existingSale }
      );
    }
  }

  // Sort items deterministically to reduce lock contention
  const sortedInputs = [...items].sort((a, b) =>
    String(a.productId).localeCompare(String(b.productId))
  );
  const productIds = sortedInputs.map((item) => item.productId);
  const dbProducts = await Product.find({
    _id: { $in: productIds },
    businessId: business._id,
  }).lean();

  const breakdown = calculateSaleBreakdown(sortedInputs, dbProducts);

  const decrementedRecords = [];
  const updatedStockMap = new Map();

  try {
    // Atomically decrement each product's stock only if availableStock >= quantity
    for (const item of breakdown.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          businessId: business._id,
          availableStock: { $gte: item.quantity },
        },
        {
          $inc: { availableStock: -item.quantity },
        },
        { new: true }
      );

      if (!updatedProduct) {
        const latest = await Product.findById(item.productId).lean();
        if (!latest) {
          throw new AppError(
            `Product ${item.productName} is no longer available in inventory.`,
            404,
            'PRODUCT_NOT_FOUND'
          );
        }
        throw new AppError(
          `Insufficient stock for ${item.productName}: requested ${item.quantity} ${item.unit}, available ${latest.availableStock} ${latest.unit}.`,
          400,
          'INSUFFICIENT_STOCK'
        );
      }

      const previousStock = updatedProduct.availableStock + item.quantity;
      decrementedRecords.push({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        previousStock,
        updatedStock: updatedProduct.availableStock,
      });
      updatedStockMap.set(String(item.productId), updatedProduct.availableStock);
    }

    const transactionId = generateTransactionId();
    const saleDoc = await Sale.create({
      businessId: business._id,
      transactionId,
      ...(safeIdempotencyKey ? { idempotencyKey: safeIdempotencyKey } : {}),
      items: breakdown.items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        purchaseCost: item.purchaseCost,
        itemRevenue: item.itemRevenue,
        itemCost: item.itemCost,
        itemProfit: item.itemProfit,
      })),
      totalRevenue: breakdown.totalRevenue,
      totalCost: breakdown.totalCost,
      grossProfit: breakdown.grossProfit,
      spokenCommand,
      inputSource: ['voice', 'text', 'manual'].includes(inputSource) ? inputSource : 'text',
    });

    try {
      const movementDocs = decrementedRecords.map((rec) => ({
        productId: rec.productId,
        productName: rec.productName,
        businessId: business._id,
        movementType: 'SALE',
        previousStock: rec.previousStock,
        quantityChanged: -rec.quantity,
        updatedStock: rec.updatedStock,
        relatedTransactionId: saleDoc.transactionId,
        note: spokenCommand ? `Sale via command: "${spokenCommand}"` : 'Confirmed retail sale',
      }));
      await InventoryMovement.insertMany(movementDocs);
    } catch (movementError) {
      await Sale.deleteOne({ _id: saleDoc._id }).catch(() => {});
      throw movementError;
    }

    const saleObject = saleDoc.toObject();
    const spokenResponse = buildSpokenSaleConfirmation(saleObject, updatedStockMap);

    return {
      sale: saleObject,
      spokenResponse,
      updatedInventory: decrementedRecords,
    };
  } catch (error) {
    // Compensating rollback so inventory remains consistent if any step fails
    for (const rec of decrementedRecords) {
      await Product.updateOne(
        { _id: rec.productId },
        { $inc: { availableStock: rec.quantity } }
      ).catch((rollbackErr) => {
        console.error('[Rollback Error]', rollbackErr);
      });
    }

    if (error.code === 11000 && safeIdempotencyKey) {
      const existingSale = await Sale.findOne({ idempotencyKey: safeIdempotencyKey }).lean();
      throw new AppError(
        'This transaction has already been confirmed and recorded.',
        409,
        'DUPLICATE_CONFIRMATION',
        { existingTransactionId: existingSale?.transactionId, sale: existingSale }
      );
    }

    throw error;
  }
}

async function listSales({ search = '', startDate = '', endDate = '', limit = 100, businessId = null } = {}) {
  const business = await getPrimaryBusiness(businessId);
  const filter = { businessId: business._id };

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) {
      filter.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      if (endDate.length <= 10) {
        end.setHours(23, 59, 59, 999);
      }
      filter.createdAt.$lte = end;
    }
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { transactionId: { $regex: escaped, $options: 'i' } },
      { spokenCommand: { $regex: escaped, $options: 'i' } },
      { 'items.productName': { $regex: escaped, $options: 'i' } },
    ];
  }

  return Sale.find(filter)
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 100, 300))
    .lean();
}

async function getSaleById(idOrTxn, { businessId = null } = {}) {
  const business = await getPrimaryBusiness(businessId);
  let sale = null;

  if (/^[0-9a-fA-F]{24}$/.test(String(idOrTxn))) {
    sale = await Sale.findOne({ _id: idOrTxn, businessId: business._id }).lean();
  }
  if (!sale) {
    sale = await Sale.findOne({ transactionId: idOrTxn, businessId: business._id }).lean();
  }
  if (!sale) {
    throw new AppError('Sale transaction not found.', 404, 'SALE_NOT_FOUND');
  }
  return sale;
}

module.exports = {
  createSalePreview,
  confirmSale,
  listSales,
  getSaleById,
};
