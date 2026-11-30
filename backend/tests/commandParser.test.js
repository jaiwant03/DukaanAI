const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCommand } = require('../services/commandParser');

const MOCK_PRODUCTS = [
  { _id: 'p1', productName: 'Rice packet', sellingPrice: 60, purchaseCost: 45, availableStock: 50, unit: 'packets' },
  { _id: 'p2', productName: 'Cooking oil (1 litre)', sellingPrice: 150, purchaseCost: 125, availableStock: 30, unit: 'litres' },
  { _id: 'p3', productName: 'Sugar (1 kg)', sellingPrice: 50, purchaseCost: 40, availableStock: 40, unit: 'kg' },
  { _id: 'p4', productName: 'Milk packet', sellingPrice: 30, purchaseCost: 25, availableStock: 35, unit: 'packets' },
  { _id: 'p5', productName: 'Wheat flour (1 kg)', sellingPrice: 45, purchaseCost: 35, availableStock: 25, unit: 'kg' },
  { _id: 'p6', productName: 'Tea powder (250 g)', sellingPrice: 120, purchaseCost: 95, availableStock: 20, unit: 'packs' },
];

test('parses primary demonstration sale command accurately', () => {
  const result = parseCommand('I sold 5 packets of rice and 3 litres of cooking oil.', MOCK_PRODUCTS);
  assert.equal(result.status, 'PARSED');
  assert.equal(result.intent, 'RECORD_SALE');
  assert.equal(result.items.length, 2);
  assert.deepEqual(result.items[0], {
    productId: 'p1',
    productName: 'Rice packet',
    quantity: 5,
    unit: 'packets',
  });
  assert.deepEqual(result.items[1], {
    productId: 'p2',
    productName: 'Cooking oil (1 litre)',
    quantity: 3,
    unit: 'litres',
  });
});

test('handles word quantities and common product phrasing variations', () => {
  const result = parseCommand(
    'Sold five rice packets, two kg of sugar and 1 tea powder',
    MOCK_PRODUCTS
  );
  assert.equal(result.status, 'PARSED');
  assert.equal(result.intent, 'RECORD_SALE');
  assert.equal(result.items.length, 3);
  assert.equal(result.items[0].productId, 'p1');
  assert.equal(result.items[0].quantity, 5);
  assert.equal(result.items[1].productId, 'p3');
  assert.equal(result.items[1].quantity, 2);
  assert.equal(result.items[2].productId, 'p6');
  assert.equal(result.items[2].quantity, 1);
});

test('merges duplicate product mentions in a single sentence', () => {
  const result = parseCommand('I sold 2 rice and 3 packets of rice', MOCK_PRODUCTS);
  assert.equal(result.status, 'PARSED');
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].productId, 'p1');
  assert.equal(result.items[0].quantity, 5);
});

test('detects missing quantities clearly', () => {
  const result = parseCommand('I sold rice and cooking oil', MOCK_PRODUCTS);
  assert.equal(result.status, 'MISSING_QUANTITY');
  assert.deepEqual(result.missingQuantityItems, ['Rice packet', 'Cooking oil (1 litre)']);
});

test('rejects zero and negative quantities', () => {
  const zeroResult = parseCommand('I sold 0 packets of rice', MOCK_PRODUCTS);
  assert.equal(zeroResult.status, 'INVALID_QUANTITY');

  const negResult = parseCommand('I sold -3 packets of rice', MOCK_PRODUCTS);
  assert.equal(negResult.status, 'INVALID_QUANTITY');
});

test('flags unknown products without inventing matches', () => {
  const result = parseCommand('I sold 4 bottles of mango juice', MOCK_PRODUCTS);
  assert.equal(result.status, 'PRODUCT_NOT_FOUND');
  assert.deepEqual(result.unknownProducts, ['mango juice']);
});

test('refuses to silently guess ambiguous products', () => {
  const productsWithAmbiguity = [
    ...MOCK_PRODUCTS,
    { _id: 'p7', productName: 'Coconut oil (500 ml)', sellingPrice: 110, purchaseCost: 90, availableStock: 15, unit: 'bottles' },
  ];
  const result = parseCommand('I sold 2 litres of oil', productsWithAmbiguity);
  assert.equal(result.status, 'AMBIGUOUS_PRODUCT');
  assert.equal(result.ambiguousProducts[0].candidates.length, 2);
});

test('rejects unsupported commands politely', () => {
  const result = parseCommand('Tell me a funny joke about weather', MOCK_PRODUCTS);
  assert.equal(result.status, 'UNSUPPORTED');
  assert.equal(result.intent, 'UNSUPPORTED');
});

test('classifies supported business questions accurately', () => {
  assert.equal(parseCommand('What are my total sales today?', MOCK_PRODUCTS).questionType, 'TODAY_SALES');
  assert.equal(parseCommand('How much gross profit did I make today?', MOCK_PRODUCTS).questionType, 'TODAY_PROFIT');
  assert.equal(parseCommand('Which product sold the most?', MOCK_PRODUCTS).questionType, 'TOP_PRODUCT');
  assert.equal(parseCommand('Show my recent transactions.', MOCK_PRODUCTS).questionType, 'RECENT_TRANSACTIONS');
  assert.equal(parseCommand('Which products need restocking?', MOCK_PRODUCTS).questionType, 'LOW_STOCK');

  const stockQ = parseCommand('How much rice stock is remaining?', MOCK_PRODUCTS);
  assert.equal(stockQ.questionType, 'PRODUCT_STOCK');
  assert.equal(stockQ.productId, 'p1');
});

test('recognizes voice confirmation and cancellation phrases', () => {
  assert.equal(parseCommand('confirm sale', MOCK_PRODUCTS).intent, 'CONFIRM_SALE');
  assert.equal(parseCommand('yes', MOCK_PRODUCTS).intent, 'CONFIRM_SALE');
  assert.equal(parseCommand('Yes, confirm', MOCK_PRODUCTS).intent, 'CONFIRM_SALE');
  assert.equal(parseCommand('yes confirm sale', MOCK_PRODUCTS).intent, 'CONFIRM_SALE');
  assert.equal(parseCommand('cancel', MOCK_PRODUCTS).intent, 'CANCEL_SALE');
  assert.equal(parseCommand('no, cancel', MOCK_PRODUCTS).intent, 'CANCEL_SALE');
});
