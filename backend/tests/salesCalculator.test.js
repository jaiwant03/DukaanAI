const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateSaleBreakdown, buildSpokenSaleConfirmation } = require('../services/salesCalculator');

const PRODUCTS = [
  {
    _id: 'rice-1',
    productName: 'Rice packet',
    sellingPrice: 60,
    purchaseCost: 45,
    availableStock: 50,
    unit: 'packets',
    reorderThreshold: 12,
  },
  {
    _id: 'oil-1',
    productName: 'Cooking oil (1 litre)',
    sellingPrice: 150,
    purchaseCost: 125,
    availableStock: 30,
    unit: 'litres',
    reorderThreshold: 8,
  },
];

test('calculates exact revenue, cost, profit, and projected stock for demo sale', () => {
  const breakdown = calculateSaleBreakdown(
    [
      { productId: 'rice-1', quantity: 5 },
      { productId: 'oil-1', quantity: 3 },
    ],
    PRODUCTS
  );

  assert.equal(breakdown.items[0].itemRevenue, 300);
  assert.equal(breakdown.items[0].itemCost, 225);
  assert.equal(breakdown.items[0].itemProfit, 75);
  assert.equal(breakdown.items[0].projectedStock, 45);

  assert.equal(breakdown.items[1].itemRevenue, 450);
  assert.equal(breakdown.items[1].itemCost, 375);
  assert.equal(breakdown.items[1].itemProfit, 75);
  assert.equal(breakdown.items[1].projectedStock, 27);

  assert.equal(breakdown.totalRevenue, 750);
  assert.equal(breakdown.totalCost, 600);
  assert.equal(breakdown.grossProfit, 150);
});

test('formats accurate spoken confirmation matching post-sale inventory', () => {
  const breakdown = calculateSaleBreakdown(
    [
      { productId: 'rice-1', quantity: 5 },
      { productId: 'oil-1', quantity: 3 },
    ],
    PRODUCTS
  );

  const stockMap = new Map([
    ['rice-1', 45],
    ['oil-1', 27],
  ]);

  const spoken = buildSpokenSaleConfirmation(breakdown, stockMap);
  assert.equal(
    spoken,
    'Your sale has been recorded successfully. You sold 5 rice packets and 3 litres of cooking oil. Your total sale amount is 750 rupees. Your rice stock is now 45 packets and cooking oil stock is 27 litres.'
  );
});

test('rejects sale when requested quantity exceeds available stock', () => {
  assert.throws(
    () => calculateSaleBreakdown([{ productId: 'rice-1', quantity: 51 }], PRODUCTS),
    (err) => err.code === 'INSUFFICIENT_STOCK' && err.statusCode === 400
  );
});

test('rejects non-positive quantities', () => {
  assert.throws(
    () => calculateSaleBreakdown([{ productId: 'rice-1', quantity: 0 }], PRODUCTS),
    (err) => err.code === 'INVALID_QUANTITY' && err.statusCode === 400
  );
});
