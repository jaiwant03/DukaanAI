const Sale = require('../models/Sale');
const Product = require('../models/Product');
const { getPrimaryBusiness, serializeProduct } = require('./inventoryService');
const { roundCurrency } = require('./salesCalculator');

function getStartOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

function toLocalDateKey(dateValue) {
  const d = new Date(dateValue);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getStartOfWeek(daysAgoOffset = 0) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const day = start.getDay();
  const diffToMonday = day === 0 ? 6 : day - 1;
  start.setDate(start.getDate() - diffToMonday - daysAgoOffset);
  return start;
}

async function getOverviewAnalytics({ businessId = null } = {}) {
  const business = await getPrimaryBusiness(businessId);
  const todayStart = getStartOfToday();

  const [allSales, todaySales, products] = await Promise.all([
    Sale.find({ businessId: business._id }).sort({ createdAt: -1 }).lean(),
    Sale.find({ businessId: business._id, createdAt: { $gte: todayStart } })
      .sort({ createdAt: -1 })
      .lean(),
    Product.find({ businessId: business._id }).sort({ productName: 1 }).lean(),
  ]);

  const serializedProducts = products.map(serializeProduct);
  const lowStockProducts = serializedProducts.filter((p) => p.isLowStock);

  const todayRevenue = roundCurrency(
    todaySales.reduce((sum, sale) => sum + (sale.totalRevenue || 0), 0)
  );
  const todayCost = roundCurrency(
    todaySales.reduce((sum, sale) => sum + (sale.totalCost || 0), 0)
  );
  const todayGrossProfit = roundCurrency(
    todaySales.reduce((sum, sale) => sum + (sale.grossProfit || 0), 0)
  );

  const allTimeRevenue = roundCurrency(
    allSales.reduce((sum, sale) => sum + (sale.totalRevenue || 0), 0)
  );
  const allTimeGrossProfit = roundCurrency(
    allSales.reduce((sum, sale) => sum + (sale.grossProfit || 0), 0)
  );

  const productStatsMap = new Map();
  for (const sale of allSales) {
    for (const item of sale.items || []) {
      const key = String(item.productId);
      const current = productStatsMap.get(key) || {
        productId: key,
        productName: item.productName,
        unit: item.unit,
        unitsSold: 0,
        revenue: 0,
        profit: 0,
      };
      current.unitsSold = roundCurrency(current.unitsSold + item.quantity);
      current.revenue = roundCurrency(current.revenue + item.itemRevenue);
      current.profit = roundCurrency(current.profit + item.itemProfit);
      productStatsMap.set(key, current);
    }
  }

  const topProducts = Array.from(productStatsMap.values()).sort(
    (a, b) => b.revenue - a.revenue || b.unitsSold - a.unitsSold
  );

  const insights = buildDataDrivenInsights({
    allSales,
    todaySales,
    topProducts,
    serializedProducts,
  });

  return {
    business,
    today: {
      revenue: todayRevenue,
      cost: todayCost,
      grossProfit: todayGrossProfit,
      transactionCount: todaySales.length,
    },
    allTime: {
      revenue: allTimeRevenue,
      grossProfit: allTimeGrossProfit,
      transactionCount: allSales.length,
    },
    inventorySummary: {
      totalProducts: serializedProducts.length,
      lowStockCount: lowStockProducts.length,
      outOfStockCount: serializedProducts.filter((p) => p.stockStatus === 'OUT_OF_STOCK').length,
      lowStockProducts,
    },
    topProducts: topProducts.slice(0, 6),
    recentSales: allSales.slice(0, 5),
    insights,
  };
}

function buildDataDrivenInsights({ allSales, todaySales, topProducts, serializedProducts }) {
  const insights = [];

  if (topProducts.length > 0) {
    const topItem = topProducts[0];
    insights.push({
      id: 'top-selling',
      type: 'positive',
      title: 'Top-Selling Product',
      message: `${topItem.productName} is your highest-revenue product based on recorded sales (${topItem.unitsSold} ${topItem.unit} sold, ₹${topItem.revenue} revenue).`,
    });
  } else {
    insights.push({
      id: 'no-sales-yet',
      type: 'info',
      title: 'Waiting for Sales Activity',
      message:
        'No sales have been recorded yet. Record a voice or text sale to unlock product rankings and profit insights.',
    });
  }

  const atThreshold = serializedProducts.filter((p) => p.availableStock <= p.reorderThreshold);
  const approachingThreshold = serializedProducts.filter(
    (p) => p.availableStock > p.reorderThreshold && p.availableStock <= p.reorderThreshold + 5
  );

  if (atThreshold.length > 0) {
    const names = atThreshold
      .map((p) => `${p.productName} (${p.availableStock} ${p.unit} left, threshold ${p.reorderThreshold})`)
      .join('; ');
    insights.push({
      id: 'reorder-now',
      type: 'warning',
      title: 'Restocking Recommended',
      message: `Products at or below reorder threshold: ${names}.`,
    });
  } else if (approachingThreshold.length > 0) {
    const first = approachingThreshold[0];
    insights.push({
      id: 'approaching-threshold',
      type: 'warning',
      title: 'Approaching Reorder Threshold',
      message: `${first.productName} is approaching its reorder threshold (${first.availableStock} ${first.unit} remaining vs threshold of ${first.reorderThreshold}).`,
    });
  } else {
    insights.push({
      id: 'healthy-stock',
      type: 'positive',
      title: 'Healthy Inventory Levels',
      message: 'All products are currently stocked above their configured reorder thresholds.',
    });
  }

  // Honest week-over-week comparison using real DB timestamps
  const thisWeekStart = getStartOfWeek(0);
  const lastWeekStart = getStartOfWeek(7);

  const thisWeekSales = allSales.filter((s) => new Date(s.createdAt) >= thisWeekStart);
  const lastWeekSales = allSales.filter(
    (s) => new Date(s.createdAt) >= lastWeekStart && new Date(s.createdAt) < thisWeekStart
  );

  if (thisWeekSales.length > 0 && lastWeekSales.length > 0) {
    const thisWeekRev = roundCurrency(
      thisWeekSales.reduce((sum, s) => sum + (s.totalRevenue || 0), 0)
    );
    const lastWeekRev = roundCurrency(
      lastWeekSales.reduce((sum, s) => sum + (s.totalRevenue || 0), 0)
    );
    const comparison =
      thisWeekRev > lastWeekRev
        ? 'higher than'
        : thisWeekRev < lastWeekRev
          ? 'lower than'
          : 'equal to';
    insights.push({
      id: 'weekly-comparison',
      type: thisWeekRev >= lastWeekRev ? 'positive' : 'info',
      title: 'Weekly Revenue Comparison',
      message: `Your recorded revenue this week (₹${thisWeekRev}) is ${comparison} last week (₹${lastWeekRev}).`,
    });
  } else {
    insights.push({
      id: 'insufficient-history',
      type: 'info',
      title: 'Historical Trend Analysis',
      message:
        todaySales.length > 0
          ? `Today has ${todaySales.length} recorded transaction(s). More multi-week sales data is required to compare weekly revenue trends.`
          : 'More historical sales records across multiple weeks are required before comparing weekly revenue trends.',
    });
  }

  return insights;
}

async function getSalesAnalytics({ days = 7, businessId = null } = {}) {
  const business = await getPrimaryBusiness(businessId);
  const safeDays = Math.min(Math.max(Number(days) || 7, 1), 90);
  const start = new Date();
  start.setDate(start.getDate() - (safeDays - 1));
  start.setHours(0, 0, 0, 0);

  const sales = await Sale.find({
    businessId: business._id,
    createdAt: { $gte: start },
  })
    .sort({ createdAt: 1 })
    .lean();

  const dailyBuckets = new Map();
  for (let i = 0; i < safeDays; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = toLocalDateKey(d);
    dailyBuckets.set(key, {
      date: key,
      label: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      revenue: 0,
      cost: 0,
      grossProfit: 0,
      transactions: 0,
    });
  }

  for (const sale of sales) {
    const key = toLocalDateKey(sale.createdAt);
    const bucket = dailyBuckets.get(key);
    if (bucket) {
      bucket.revenue = roundCurrency(bucket.revenue + sale.totalRevenue);
      bucket.cost = roundCurrency(bucket.cost + sale.totalCost);
      bucket.grossProfit = roundCurrency(bucket.grossProfit + sale.grossProfit);
      bucket.transactions += 1;
    }
  }

  return {
    days: safeDays,
    series: Array.from(dailyBuckets.values()),
    hasData: sales.length > 0,
  };
}

async function getProductAnalytics({ businessId = null } = {}) {
  const business = await getPrimaryBusiness(businessId);
  const [sales, products] = await Promise.all([
    Sale.find({ businessId: business._id }).lean(),
    Product.find({ businessId: business._id }).lean(),
  ]);

  const metricsMap = new Map(
    products.map((p) => [
      String(p._id),
      {
        productId: String(p._id),
        productName: p.productName,
        unit: p.unit,
        currentStock: p.availableStock,
        reorderThreshold: p.reorderThreshold,
        unitsSold: 0,
        revenue: 0,
        cost: 0,
        profit: 0,
      },
    ])
  );

  for (const sale of sales) {
    for (const item of sale.items || []) {
      const key = String(item.productId);
      const entry = metricsMap.get(key) || {
        productId: key,
        productName: item.productName,
        unit: item.unit,
        currentStock: 0,
        reorderThreshold: 0,
        unitsSold: 0,
        revenue: 0,
        cost: 0,
        profit: 0,
      };
      entry.unitsSold = roundCurrency(entry.unitsSold + item.quantity);
      entry.revenue = roundCurrency(entry.revenue + item.itemRevenue);
      entry.cost = roundCurrency(entry.cost + item.itemCost);
      entry.profit = roundCurrency(entry.profit + item.itemProfit);
      metricsMap.set(key, entry);
    }
  }

  const items = Array.from(metricsMap.values()).sort(
    (a, b) => b.revenue - a.revenue || b.unitsSold - a.unitsSold
  );

  return {
    products: items,
    hasSalesData: sales.length > 0,
  };
}

module.exports = {
  getOverviewAnalytics,
  getSalesAnalytics,
  getProductAnalytics,
};
