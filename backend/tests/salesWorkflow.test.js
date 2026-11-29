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
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const json = await response.json();
  return { status: response.status, body: json };
}

test.before(async () => {
  await mongoose.connect(TEST_MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.dropDatabase();
  await ensureDemoDataSeeded();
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

test('auth guards, signup, login, isolation, conversations, and complete sales workflow pass', async () => {
  // 0. Unauthenticated requests to protected routes MUST return 401
  const unauthProducts = await apiRequest('/api/products');
  assert.equal(unauthProducts.status, 401);
  const unauthConvs = await apiRequest('/api/conversations');
  assert.equal(unauthConvs.status, 401);

  // 0b. Invalid login returns 401
  const badLogin = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'demo@dukaanai.in', password: 'WrongPassword!' }),
  });
  assert.equal(badLogin.status, 401);

  // 0c. Valid login as Demo Retail Store succeeds
  const demoLogin = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'demo@dukaanai.in', password: 'Demo@1234', rememberMe: true }),
  });
  assert.equal(demoLogin.status, 200);
  const demoToken = demoLogin.body.data.token;
  assert.ok(demoToken);
  const authHeaders = { Authorization: `Bearer ${demoToken}` };

  // 0d. Signup creates a new isolated store and rejects duplicate email
  const signupRes = await apiRequest('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Ramesh Verma',
      shopName: 'Verma Kirana Mart',
      email: 'ramesh@vermakirana.in',
      phone: '9876543210',
      password: 'Password123',
      confirmPassword: 'Password123',
      acceptTerms: true,
    }),
  });
  assert.equal(signupRes.status, 201);
  const user2Token = signupRes.body.data.token;
  assert.equal(signupRes.body.data.business.shopName, 'Verma Kirana Mart');

  const dupSignup = await apiRequest('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Another Name',
      shopName: 'Other Mart',
      email: 'ramesh@vermakirana.in',
      phone: '9876543211',
      password: 'Password123',
      confirmPassword: 'Password123',
      acceptTerms: true,
    }),
  });
  assert.equal(dupSignup.status, 409);
  assert.equal(dupSignup.body.code, 'EMAIL_ALREADY_EXISTS');

  // 1. Verify 6 demo products seeded for Demo Retail Store
  const productsRes = await apiRequest('/api/products', { headers: authHeaders });
  assert.equal(productsRes.status, 200);
  assert.equal(productsRes.body.data.length, 6);

  const initialRice = productsRes.body.data.find((p) => p.productName === 'Rice packet');
  const initialOil = productsRes.body.data.find((p) => p.productName === 'Cooking oil (1 litre)');
  assert.equal(initialRice.availableStock, 50);
  assert.equal(initialOil.availableStock, 30);

  // Verify User 2 cannot edit User 1's product (multi-tenant ownership isolation)
  const crossEdit = await apiRequest(`/api/products/${initialRice._id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${user2Token}` },
    body: JSON.stringify({ availableStock: 999 }),
  });
  assert.equal(crossEdit.status, 404);

  // 2. Parse voice/text command -> preview generated WITHOUT changing DB stock
  const cmdRes = await apiRequest('/api/assistant/command', {
    method: 'POST',
    headers: authHeaders,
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
    headers: authHeaders,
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

  // Verify User 2's isolated store still has 0 sales & 50 Rice
  const user2Overview = await apiRequest('/api/analytics/overview', {
    headers: { Authorization: `Bearer ${user2Token}` },
  });
  assert.equal(user2Overview.body.data.today.transactionCount, 0);

  // 4. Repeated confirmation with same idempotencyKey MUST NOT create duplicate sale
  const dupRes = await apiRequest('/api/sales/confirm', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(confirmPayload),
  });
  assert.equal(dupRes.status, 409);
  assert.equal(dupRes.body.code, 'DUPLICATE_CONFIRMATION');

  const saleCount = await Sale.countDocuments({ businessId: demoLogin.body.data.business._id });
  assert.equal(saleCount, 1);

  const movementsCount = await InventoryMovement.countDocuments({
    businessId: demoLogin.body.data.business._id,
    movementType: 'SALE',
  });
  assert.equal(movementsCount, 2);

  // 5. Insufficient stock & unknown product handling
  const overSellRes = await apiRequest('/api/assistant/command', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ command: 'I sold 100 packets of rice' }),
  });
  assert.equal(overSellRes.status, 400);
  assert.equal(overSellRes.body.code, 'INSUFFICIENT_STOCK');

  const unknownRes = await apiRequest('/api/assistant/command', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ command: 'I sold 2 bottles of cold soda' }),
  });
  assert.equal(unknownRes.status, 400);
  assert.equal(unknownRes.body.code, 'PRODUCT_NOT_FOUND');

  // 6. Dashboard analytics & voice questions reflect real database records
  const overviewRes = await apiRequest('/api/analytics/overview', { headers: authHeaders });
  assert.equal(overviewRes.status, 200);
  assert.equal(overviewRes.body.data.today.revenue, 750);
  assert.equal(overviewRes.body.data.today.grossProfit, 150);

  const qSalesRes = await apiRequest('/api/assistant/question', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ question: 'What are my total sales today?' }),
  });
  assert.equal(qSalesRes.status, 200);
  assert.match(qSalesRes.body.data.answer, /750 rupees/);

  const qStockRes = await apiRequest('/api/assistant/question', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ question: 'How much rice stock is remaining?' }),
  });
  assert.equal(qStockRes.status, 200);
  assert.match(qStockRes.body.data.answer, /45 packets/);

  // 7. Persistent conversation history CRUD & isolation
  const convCreate = await apiRequest('/api/conversations', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({}),
  });
  assert.equal(convCreate.status, 201);
  const convId = convCreate.body.data._id;

  const convAppend = await apiRequest(`/api/conversations/${convId}/messages`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      messages: [
        { role: 'user', content: 'I sold 5 packets of rice and 3 litres of cooking oil.', type: 'text' },
      ],
    }),
  });
  assert.equal(convAppend.status, 200);
  assert.equal(convAppend.body.data.messages.length, 1);

  const user2ConvAccess = await apiRequest(`/api/conversations/${convId}`, {
    headers: { Authorization: `Bearer ${user2Token}` },
  });
  assert.equal(user2ConvAccess.status, 404);

  // 8. Logout invalidates token
  const logoutRes = await apiRequest('/api/auth/logout', {
    method: 'POST',
    headers: authHeaders,
  });
  assert.equal(logoutRes.status, 200);

  const afterLogout = await apiRequest('/api/products', { headers: authHeaders });
  assert.equal(afterLogout.status, 401);
});
