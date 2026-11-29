const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

const createApp = require('../app');
const { ensureDemoDataSeeded } = require('../scripts/seedDemoData');
const Product = require('../models/Product');
const Sale = require('../models/Sale');
const InventoryMovement = require('../models/InventoryMovement');

const TEST_MONGO_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/dukaanai_test';

let server;
let baseUrl;

async function apiRequest(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const json = await response.json();
  return { status: response.status, body: json };
}

test.before(async () => {
  await mongoose.connect(TEST_MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.dropDatabase();
  await ensureDemoDataSeeded();
  // Ensure idempotent restart does not create duplicates
  const secondSeed = await ensureDemoDataSeeded();
  assert.equal(secondSeed.seededProducts, false);

  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

test('complete voice-to-database workflow passes all hackathon verification checks', async () => {
  // 1. Verify 6 demo products seeded with exact initial quantities
  const productsRes = await apiRequest('/api/products');
  assert.equal(productsRes.status, 200);
  assert.equal(productsRes.body.data.length, 6);

  const initialRice = productsRes.body.data.find((p) => p.productName === 'Rice packet');
  const initialOil = productsRes.body.data.find((p) => p.productName === 'Cooking oil (1 litre)');
  assert.equal(initialRice.availableStock, 50);
  assert.equal(initialOil.availableStock, 30);

  // 2. Parse voice/text command -> preview generated WITHOUT changing DB stock
  const cmdRes = await apiRequest('/api/assistant/command', {
    method: 'POST',
    body: JSON.stringify({
      command: 'I sold 5 packets of rice and 3 litres of cooking oil.',
      inputSource: 'voice',
    }),
  });
  assert.equal(cmdRes.status, 200);
  assert.equal(cmdRes.body.type, 'SALE_PREVIEW');
  const preview = cmdRes.body.data;
  assert.equal(preview.totalRevenue, 750);
  assert.equal(preview.totalCost, 600);
  assert.equal(preview.grossProfit, 150);

  // Confirm inventory unchanged before confirmation
  const riceBeforeConfirm = await Product.findById(initialRice._id).lean();
  const oilBeforeConfirm = await Product.findById(initialOil._id).lean();
  assert.equal(riceBeforeConfirm.availableStock, 50);
  assert.equal(oilBeforeConfirm.availableStock, 30);

  // 3. Confirm sale -> persists Sale, decrements stock, writes InventoryMovement
  const confirmPayload = {
    items: preview.items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    idempotencyKey: preview.idempotencyKey,
    spokenCommand: preview.spokenCommand,
    inputSource: 'voice',
  };

  const confirmRes = await apiRequest('/api/sales/confirm', {
    method: 'POST',
    body: JSON.stringify(confirmPayload),
  });
  assert.equal(confirmRes.status, 201);
  assert.equal(confirmRes.body.data.sale.totalRevenue, 750);
  assert.equal(confirmRes.body.data.sale.totalCost, 600);
  assert.equal(confirmRes.body.data.sale.grossProfit, 150);
  assert.match(confirmRes.body.data.spokenResponse, /750 rupees/);
  assert.match(confirmRes.body.data.spokenResponse, /45 packets/);
  assert.match(confirmRes.body.data.spokenResponse, /27 litres/);

  const riceAfter = await Product.findById(initialRice._id).lean();
  const oilAfter = await Product.findById(initialOil._id).lean();
  assert.equal(riceAfter.availableStock, 45);
  assert.equal(oilAfter.availableStock, 27);

  // 4. Repeated confirmation with same idempotencyKey MUST NOT create duplicate sale
  const dupRes = await apiRequest('/api/sales/confirm', {
    method: 'POST',
    body: JSON.stringify(confirmPayload),
  });
  assert.equal(dupRes.status, 409);
  assert.equal(dupRes.body.code, 'DUPLICATE_CONFIRMATION');

  const saleCount = await Sale.countDocuments();
  assert.equal(saleCount, 1);

  const movementsCount = await InventoryMovement.countDocuments({ movementType: 'SALE' });
  assert.equal(movementsCount, 2);

  // 5. Insufficient stock handled cleanly without corrupting stock
  const overSellRes = await apiRequest('/api/assistant/command', {
    method: 'POST',
    body: JSON.stringify({ command: 'I sold 100 packets of rice' }),
  });
  assert.equal(overSellRes.status, 400);
  assert.equal(overSellRes.body.code, 'INSUFFICIENT_STOCK');
  const riceUnchanged = await Product.findById(initialRice._id).lean();
  assert.equal(riceUnchanged.availableStock, 45);

  // 6. Unknown product handled cleanly
  const unknownRes = await apiRequest('/api/assistant/command', {
    method: 'POST',
    body: JSON.stringify({ command: 'I sold 2 bottles of cold soda' }),
  });
  assert.equal(unknownRes.status, 400);
  assert.equal(unknownRes.body.code, 'PRODUCT_NOT_FOUND');

  // 7. Dashboard analytics & voice questions reflect real database records
  const overviewRes = await apiRequest('/api/analytics/overview');
  assert.equal(overviewRes.status, 200);
  assert.equal(overviewRes.body.data.today.revenue, 750);
  assert.equal(overviewRes.body.data.today.grossProfit, 150);
  assert.equal(overviewRes.body.data.today.transactionCount, 1);

  const qSalesRes = await apiRequest('/api/assistant/question', {
    method: 'POST',
    body: JSON.stringify({ question: 'What are my total sales today?' }),
  });
  assert.equal(qSalesRes.status, 200);
  assert.match(qSalesRes.body.data.answer, /750 rupees/);

  const qStockRes = await apiRequest('/api/assistant/question', {
    method: 'POST',
    body: JSON.stringify({ question: 'How much rice stock is remaining?' }),
  });
  assert.equal(qStockRes.status, 200);
  assert.match(qStockRes.body.data.answer, /45 packets/);

  // 8. Optional AI check gracefully reports missing API key without crashing
  const aiTestRes = await apiRequest('/api/assistant/test-ai', { method: 'POST' });
  assert.equal(aiTestRes.status, 200);
  assert.equal(aiTestRes.body.data.message, 'AI API key not configured');
});
