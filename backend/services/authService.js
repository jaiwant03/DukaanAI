const User = require('../models/User');
const Business = require('../models/Business');
const Product = require('../models/Product');
const InventoryMovement = require('../models/InventoryMovement');
const Session = require('../models/Session');
const AppError = require('../utils/apiError');
const { DEMO_PRODUCTS } = require('../scripts/seedDemoData');
const {
  hashPassword,
  verifyPassword,
  generateSessionToken,
  hashToken,
} = require('../utils/password');

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * ONE_DAY_MS;

function sanitizeUser(userDoc) {
  if (!userDoc) return null;
  const obj = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
  delete obj.passwordHash;
  return obj;
}

async function createSessionForUser(user, business, rememberMe = false) {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const ttlMs = rememberMe ? THIRTY_DAYS_MS : ONE_DAY_MS;
  const expiresAt = new Date(Date.now() + ttlMs);

  await Session.create({
    tokenHash,
    userId: user._id,
    businessId: business._id,
    rememberMe: Boolean(rememberMe),
    expiresAt,
  });

  return {
    token,
    expiresAt,
    rememberMe: Boolean(rememberMe),
  };
}

async function signup({
  fullName,
  shopName,
  businessCategory,
  location,
  email,
  phone = '',
  password,
  confirmPassword,
  acceptTerms,
  seedStarterCatalog = true,
}) {
  const cleanName = String(fullName || '').trim();
  const cleanShop = String(shopName || '').trim();
  const cleanCategory = String(businessCategory || '').trim() || 'Grocery & Provision Store';
  const cleanLocation = String(location || '').trim() || 'India';
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPhone = String(phone || '').trim();

  if (!cleanName || cleanName.length < 2) {
    throw new AppError('Please enter your full name (at least 2 characters).', 400, 'INVALID_NAME');
  }
  if (!cleanShop || cleanShop.length < 2) {
    throw new AppError('Please enter your shop name.', 400, 'INVALID_SHOP_NAME');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new AppError('Please enter a valid email address.', 400, 'INVALID_EMAIL');
  }
  if (!cleanPhone || cleanPhone.replace(/\D/g, '').length < 8) {
    throw new AppError('Please enter a valid phone number.', 400, 'INVALID_PHONE');
  }
  if (!password || String(password).length < 6) {
    throw new AppError('Password must be at least 6 characters long.', 400, 'WEAK_PASSWORD');
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    throw new AppError('Password and confirm password do not match.', 400, 'PASSWORD_MISMATCH');
  }
  if (acceptTerms !== true) {
    throw new AppError('You must accept the Terms of Service to create an account.', 400, 'TERMS_REQUIRED');
  }

  const existingUser = await User.findOne({ email: cleanEmail }).lean();
  if (existingUser) {
    throw new AppError(
      'An account with this email address already exists. Please log in instead.',
      409,
      'EMAIL_ALREADY_EXISTS'
    );
  }

  const user = await User.create({
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    passwordHash: hashPassword(password),
    preferredLanguage: 'en-IN',
  });

  let business;
  try {
    business = await Business.create({
      shopName: cleanShop,
      businessCategory: cleanCategory,
      location: cleanLocation,
      currency: 'INR',
      currencySymbol: '₹',
      isDemo: false,
      ownerId: user._id,
    });

    if (seedStarterCatalog) {
      const productDocs = DEMO_PRODUCTS.map((item) => ({
        ...item,
        businessId: business._id,
        normalizedName: item.productName.toLowerCase(),
      }));
      const inserted = await Product.insertMany(productDocs);
      const movements = inserted.map((prod) => ({
        productId: prod._id,
        productName: prod.productName,
        businessId: business._id,
        movementType: 'INITIAL',
        previousStock: 0,
        quantityChanged: prod.availableStock,
        updatedStock: prod.availableStock,
        note: 'Starter store catalog initialized on signup',
      }));
      await InventoryMovement.insertMany(movements);
    }
  } catch (err) {
    await User.deleteOne({ _id: user._id }).catch(() => {});
    if (business?._id) {
      await Business.deleteOne({ _id: business._id }).catch(() => {});
    }
    throw err;
  }

  const session = await createSessionForUser(user, business, true);

  return {
    token: session.token,
    expiresAt: session.expiresAt,
    user: sanitizeUser(user),
    business: business.toObject(),
  };
}

async function login({ email, password, rememberMe = false }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (!cleanEmail || !rawPassword) {
    throw new AppError('Email and password are required.', 400, 'MISSING_CREDENTIALS');
  }

  const user = await User.findOne({ email: cleanEmail }).select('+passwordHash');
  if (!user || !user.passwordHash || !verifyPassword(rawPassword, user.passwordHash)) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  let business = await Business.findOne({ ownerId: user._id });
  if (!business) {
    business = await Business.create({
      shopName: `${user.name}'s Store`,
      businessCategory: 'Grocery & Provision Store',
      location: 'India',
      currency: 'INR',
      currencySymbol: '₹',
      isDemo: false,
      ownerId: user._id,
    });
  }

  const session = await createSessionForUser(user, business, rememberMe);

  return {
    token: session.token,
    expiresAt: session.expiresAt,
    rememberMe: session.rememberMe,
    user: sanitizeUser(user),
    business: business.toObject(),
  };
}

async function logout(tokenHash) {
  if (!tokenHash) return;
  await Session.deleteOne({ tokenHash });
}

async function updateAccountProfile({
  userId,
  businessId,
  name,
  phone,
  preferredLanguage,
  shopName,
  businessCategory,
  location,
  currentPassword,
  newPassword,
}) {
  const user = await User.findById(userId).select('+passwordHash');
  const business = await Business.findById(businessId);

  if (!user || !business) {
    throw new AppError('Account not found.', 404, 'ACCOUNT_NOT_FOUND');
  }

  if (name !== undefined && String(name).trim()) {
    user.name = String(name).trim();
  }
  if (phone !== undefined) {
    user.phone = String(phone).trim();
  }
  if (preferredLanguage && ['en-IN', 'hi-IN', 'ta-IN'].includes(preferredLanguage)) {
    user.preferredLanguage = preferredLanguage;
  }

  if (newPassword) {
    if (!currentPassword || !verifyPassword(currentPassword, user.passwordHash)) {
      throw new AppError('Current password is incorrect.', 400, 'INVALID_CURRENT_PASSWORD');
    }
    if (String(newPassword).length < 6) {
      throw new AppError('New password must be at least 6 characters long.', 400, 'WEAK_PASSWORD');
    }
    user.passwordHash = hashPassword(newPassword);
  }

  if (shopName !== undefined && String(shopName).trim()) {
    business.shopName = String(shopName).trim();
  }
  if (businessCategory !== undefined && String(businessCategory).trim()) {
    business.businessCategory = String(businessCategory).trim();
  }
  if (location !== undefined && String(location).trim()) {
    business.location = String(location).trim();
  }

  await Promise.all([user.save(), business.save()]);

  return {
    user: sanitizeUser(user),
    business: business.toObject(),
  };
}

async function requestForgotPasswordInfo(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new AppError('Please enter a valid email address.', 400, 'INVALID_EMAIL');
  }

  return {
    message:
      'Automated password-reset emails require an SMTP mail service, which is not configured in this local zero-secret-key Docker environment. Please log in with your password, try the Demo Retail Store credentials (demo@dukaanai.in), or create a new store account.',
  };
}

module.exports = {
  sanitizeUser,
  signup,
  login,
  logout,
  updateAccountProfile,
  requestForgotPasswordInfo,
};
