const AppError = require('../utils/apiError');

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function singularizeUnit(unit) {
  const lower = String(unit || 'units').trim().toLowerCase();
  if (lower === 'packets') return 'packet';
  if (lower === 'litres' || lower === 'liters') return 'litre';
  if (lower === 'packs') return 'pack';
  if (lower === 'bottles') return 'bottle';
  if (lower === 'bags') return 'bag';
  if (lower === 'pieces') return 'piece';
  if (lower === 'units') return 'unit';
  if (lower === 'boxes') return 'box';
  return lower;
}

function formatUnitForQuantity(unit, quantity) {
  const raw = String(unit || 'units').trim().toLowerCase();
  if (Number(quantity) === 1) {
    return singularizeUnit(raw);
  }
  return raw;
}

function stripParenthetical(name) {
  return String(name || '')
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatSpokenSoldItem(item) {
  const qty = Number(item.quantity);
  const unitRaw = String(item.unit || 'units').trim().toLowerCase();
  const unitWord = formatUnitForQuantity(unitRaw, qty);
  const cleanName = stripParenthetical(item.productName).toLowerCase();

  // E.g. "Rice packet" with unit "packets" -> "5 rice packets" / "1 rice packet"
  if (cleanName.endsWith(' packet') && (unitRaw === 'packets' || unitRaw === 'packet')) {
    const base = cleanName.slice(0, -' packet'.length).trim();
    return `${qty} ${base} ${unitWord}`;
  }
  if (cleanName.endsWith(' pack') && (unitRaw === 'packs' || unitRaw === 'pack')) {
    const base = cleanName.slice(0, -' pack'.length).trim();
    return `${qty} ${base} ${unitWord}`;
  }

  return `${qty} ${unitWord} of ${cleanName}`;
}

function formatSpokenStockItem(item, remainingStock) {
  const cleanName = stripParenthetical(item.productName)
    .toLowerCase()
    .replace(/\s+(packet|pack|bag|bottle)s?$/i, '')
    .trim();
  const unitWord = formatUnitForQuantity(item.unit, remainingStock);
  return { cleanName, remainingStock, unitWord };
}

function joinWithAnd(parts) {
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
}

/**
 * Computes authoritative line-item and aggregate totals from live DB product records.
 * Never trusts client-provided prices or totals.
 */
function calculateSaleBreakdown(requestedItems, productsList) {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new AppError('At least one product item is required for a sale.', 400, 'EMPTY_SALE_ITEMS');
  }

  const productMap = new Map(
    productsList.map((product) => [String(product._id || product.id), product])
  );

  // Merge duplicate productIds in the same order
  const mergedQuantities = new Map();
  for (const entry of requestedItems) {
    const id = String(entry.productId || '');
    const qty = Number(entry.quantity);

    if (!id) {
      throw new AppError('Each sale item must reference a valid productId.', 400, 'INVALID_PRODUCT_ID');
    }
    if (!Number.isFinite(qty) || qty <= 0) {
      throw new AppError('Item quantity must be a positive number greater than zero.', 400, 'INVALID_QUANTITY');
    }

    mergedQuantities.set(id, roundCurrency((mergedQuantities.get(id) || 0) + qty));
  }

  const calculatedItems = [];
  const stockIssues = [];

  for (const [productId, quantity] of mergedQuantities.entries()) {
    const product = productMap.get(productId);
    if (!product) {
      throw new AppError(`Product (${productId}) was not found in inventory.`, 404, 'PRODUCT_NOT_FOUND');
    }

    if (product.availableStock < quantity) {
      stockIssues.push({
        productId,
        productName: product.productName,
        requestedQuantity: quantity,
        availableStock: product.availableStock,
        unit: product.unit,
      });
    }

    const unitPrice = roundCurrency(product.sellingPrice);
    const purchaseCost = roundCurrency(product.purchaseCost);
    const itemRevenue = roundCurrency(quantity * unitPrice);
    const itemCost = roundCurrency(quantity * purchaseCost);
    const itemProfit = roundCurrency(itemRevenue - itemCost);

    calculatedItems.push({
      productId: product._id || product.id,
      productName: product.productName,
      quantity,
      unit: product.unit,
      unitPrice,
      purchaseCost,
      availableStock: product.availableStock,
      projectedStock: roundCurrency(product.availableStock - quantity),
      reorderThreshold: product.reorderThreshold,
      itemRevenue,
      itemCost,
      itemProfit,
    });
  }

  if (stockIssues.length > 0) {
    const summaryText = stockIssues
      .map(
        (issue) =>
          `Insufficient stock for ${issue.productName}: requested ${issue.requestedQuantity} ${issue.unit}, only ${issue.availableStock} ${issue.unit} available.`
      )
      .join(' ');

    throw new AppError(summaryText, 400, 'INSUFFICIENT_STOCK', { stockIssues });
  }

  const totalRevenue = roundCurrency(
    calculatedItems.reduce((sum, item) => sum + item.itemRevenue, 0)
  );
  const totalCost = roundCurrency(
    calculatedItems.reduce((sum, item) => sum + item.itemCost, 0)
  );
  const grossProfit = roundCurrency(totalRevenue - totalCost);

  return {
    items: calculatedItems,
    totalRevenue,
    totalCost,
    grossProfit,
  };
}

function buildSpokenSaleConfirmation(sale, updatedStockByProductId = new Map()) {
  const soldPhrases = sale.items.map((item) => formatSpokenSoldItem(item));

  const stockParts = sale.items.map((item, index) => {
    const key = String(item.productId);
    const remaining = updatedStockByProductId.has(key)
      ? updatedStockByProductId.get(key)
      : item.projectedStock;
    const info = formatSpokenStockItem(item, remaining);
    if (index === 0) {
      return `Your ${info.cleanName} stock is now ${info.remainingStock} ${info.unitWord}`;
    }
    return `${info.cleanName} stock is ${info.remainingStock} ${info.unitWord}`;
  });

  const amountText = Number.isInteger(sale.totalRevenue)
    ? `${sale.totalRevenue}`
    : sale.totalRevenue.toFixed(2);

  const stockSentence =
    stockParts.length === 1
      ? `${stockParts[0]}.`
      : stockParts.length === 2
        ? `${stockParts[0]} and ${stockParts[1]}.`
        : `${stockParts.slice(0, -1).join(', ')}, and ${stockParts[stockParts.length - 1]}.`;

  return `Your sale has been recorded successfully. You sold ${joinWithAnd(soldPhrases)}. Your total sale amount is ${amountText} rupees. ${stockSentence}`;
}

module.exports = {
  roundCurrency,
  calculateSaleBreakdown,
  buildSpokenSaleConfirmation,
  formatSpokenSoldItem,
  formatUnitForQuantity,
};
