const Product = require('../models/Product');
const Sale = require('../models/Sale');
const { getPrimaryBusiness, serializeProduct } = require('./inventoryService');
const { roundCurrency, formatUnitForQuantity } = require('./salesCalculator');

function getTodayStart() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

async function answerBusinessQuestion(parsedQuestion, { businessId = null } = {}) {
  const business = await getPrimaryBusiness(businessId);
  const questionType = parsedQuestion.questionType;

  if (questionType === 'TODAY_SALES') {
    const todaySales = await Sale.find({
      businessId: business._id,
      createdAt: { $gte: getTodayStart() },
    }).lean();

    const revenue = roundCurrency(
      todaySales.reduce((sum, s) => sum + (s.totalRevenue || 0), 0)
    );
    const grossProfit = roundCurrency(
      todaySales.reduce((sum, s) => sum + (s.grossProfit || 0), 0)
    );
    const count = todaySales.length;

    const answer =
      count === 0
        ? 'You have not recorded any sales today yet. Total sales today are 0 rupees across 0 transactions.'
        : `Today you have recorded ${count} ${count === 1 ? 'sale' : 'sales'} totaling ${revenue} rupees in revenue and ${grossProfit} rupees in gross profit.`;

    return {
      questionType,
      answer,
      spokenResponse: answer,
      data: { revenue, grossProfit, transactionCount: count },
    };
  }

  if (questionType === 'TODAY_PROFIT') {
    const todaySales = await Sale.find({
      businessId: business._id,
      createdAt: { $gte: getTodayStart() },
    }).lean();

    const grossProfit = roundCurrency(
      todaySales.reduce((sum, s) => sum + (s.grossProfit || 0), 0)
    );
    const revenue = roundCurrency(
      todaySales.reduce((sum, s) => sum + (s.totalRevenue || 0), 0)
    );

    const answer =
      todaySales.length === 0
        ? 'No sales have been recorded today yet, so your gross profit today is 0 rupees.'
        : `Your gross profit today is ${grossProfit} rupees from ${revenue} rupees in total sales across ${todaySales.length} ${todaySales.length === 1 ? 'transaction' : 'transactions'}.`;

    return {
      questionType,
      answer,
      spokenResponse: answer,
      data: { grossProfit, revenue, transactionCount: todaySales.length },
    };
  }

  if (questionType === 'PRODUCT_STOCK') {
    const product = await Product.findOne({
      _id: parsedQuestion.productId,
      businessId: business._id,
    }).lean();

    if (!product) {
      const msg = `Could not find ${parsedQuestion.productName} in inventory.`;
      return {
        questionType,
        answer: msg,
        spokenResponse: msg,
        data: null,
      };
    }

    const serialized = serializeProduct(product);
    const unitWord = formatUnitForQuantity(product.unit, product.availableStock);
    const lowStockNote = serialized.isLowStock
      ? ` Note that this is at or below your reorder threshold of ${product.reorderThreshold} ${product.unit}.`
      : '';

    const answer = `You currently have ${product.availableStock} ${unitWord} of ${product.productName} remaining in stock.${lowStockNote}`;
    return {
      questionType,
      answer,
      spokenResponse: answer,
      data: { product: serialized },
    };
  }

  if (questionType === 'AMBIGUOUS_PRODUCT_STOCK') {
    const msg = `Multiple products match "${parsedQuestion.query}": ${parsedQuestion.candidates.join(', ')}. Please ask about a specific product name.`;
    return {
      questionType,
      answer: msg,
      spokenResponse: msg,
      data: { candidates: parsedQuestion.candidates },
    };
  }

  if (questionType === 'UNKNOWN_PRODUCT_STOCK') {
    const msg = `I could not find "${parsedQuestion.query}" in your store inventory.`;
    return {
      questionType,
      answer: msg,
      spokenResponse: msg,
      data: null,
    };
  }

  if (questionType === 'TOP_PRODUCT') {
    const sales = await Sale.find({ businessId: business._id }).lean();
    if (sales.length === 0) {
      const msg = 'No sales have been recorded yet, so there is no top-selling product yet.';
      return {
        questionType,
        answer: msg,
        spokenResponse: msg,
        data: null,
      };
    }

    const tally = new Map();
    for (const sale of sales) {
      for (const item of sale.items || []) {
        const key = String(item.productId);
        const existing = tally.get(key) || {
          productId: key,
          productName: item.productName,
          unit: item.unit,
          unitsSold: 0,
          revenue: 0,
        };
        existing.unitsSold = roundCurrency(existing.unitsSold + item.quantity);
        existing.revenue = roundCurrency(existing.revenue + item.itemRevenue);
        tally.set(key, existing);
      }
    }

    const sorted = Array.from(tally.values()).sort(
      (a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue
    );
    const top = sorted[0];
    const answer = `${top.productName} sold the most, with ${top.unitsSold} ${formatUnitForQuantity(top.unit, top.unitsSold)} sold generating ${top.revenue} rupees in revenue.`;

    return {
      questionType,
      answer,
      spokenResponse: answer,
      data: { topProduct: top, ranking: sorted.slice(0, 5) },
    };
  }

  if (questionType === 'RECENT_TRANSACTIONS') {
    const recent = await Sale.find({ businessId: business._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    if (recent.length === 0) {
      const msg = 'You do not have any recorded transactions yet.';
      return {
        questionType,
        answer: msg,
        spokenResponse: msg,
        data: { transactions: [] },
      };
    }

    const latest = recent[0];
    const itemSummary = latest.items
      .map((i) => `${i.quantity} ${formatUnitForQuantity(i.unit, i.quantity)} of ${i.productName}`)
      .join(' and ');

    const answer = `You have ${recent.length} recent ${recent.length === 1 ? 'transaction' : 'transactions'} shown. The latest transaction ${latest.transactionId} was ${itemSummary} for ${latest.totalRevenue} rupees, with ${latest.grossProfit} rupees gross profit.`;

    return {
      questionType,
      answer,
      spokenResponse: answer,
      data: { transactions: recent },
    };
  }

  if (questionType === 'LOW_STOCK') {
    const products = await Product.find({ businessId: business._id }).sort({ availableStock: 1 }).lean();
    const lowStock = products.map(serializeProduct).filter((p) => p.isLowStock);

    if (lowStock.length === 0) {
      const msg = 'All products currently have healthy stock above their reorder thresholds. No restocking is needed right now.';
      return {
        questionType,
        answer: msg,
        spokenResponse: msg,
        data: { lowStockProducts: [] },
      };
    }

    const summary = lowStock
      .map((p) => `${p.productName} (${p.availableStock} ${p.unit} left)`)
      .join(', ');
    const answer = `${lowStock.length} ${lowStock.length === 1 ? 'product needs' : 'products need'} restocking: ${summary}.`;

    return {
      questionType,
      answer,
      spokenResponse: answer,
      data: { lowStockProducts: lowStock },
    };
  }

  // INVENTORY_SUMMARY fallback
  const products = await Product.find({ businessId: business._id }).sort({ productName: 1 }).lean();
  const lowCount = products.filter((p) => p.availableStock <= p.reorderThreshold).length;
  const answer = `You have ${products.length} products in inventory, with ${lowCount} item(s) at or below their reorder threshold.`;

  return {
    questionType: 'INVENTORY_SUMMARY',
    answer,
    spokenResponse: answer,
    data: { products: products.map(serializeProduct) },
  };
}

module.exports = {
  answerBusinessQuestion,
};
