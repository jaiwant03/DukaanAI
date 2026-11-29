const User = require('../models/User');
const Business = require('../models/Business');
const Product = require('../models/Product');
const InventoryMovement = require('../models/InventoryMovement');
const { connectDatabase } = require('../config/db');
const { hashPassword } = require('../utils/password');
const mongoose = require('mongoose');

const DEMO_EMAIL = 'demo@dukaanai.in';
const DEMO_DEFAULT_PASS = 'Demo@1234';

const DEMO_PRODUCTS = [
  {
    productName: 'Rice packet',
    category: 'Grains & Staples',
    sellingPrice: 60,
    purchaseCost: 45,
    availableStock: 50,
    unit: 'packets',
    reorderThreshold: 12,
  },
  {
    productName: 'Cooking oil (1 litre)',
    category: 'Oils & Ghee',
    sellingPrice: 150,
    purchaseCost: 125,
    availableStock: 30,
    unit: 'litres',
    reorderThreshold: 8,
  },
  {
    productName: 'Sugar (1 kg)',
    category: 'Pantry Staples',
    sellingPrice: 50,
    purchaseCost: 40,
    availableStock: 40,
    unit: 'kg',
    reorderThreshold: 10,
  },
  {
    productName: 'Milk packet',
    category: 'Dairy',
    sellingPrice: 30,
    purchaseCost: 25,
    availableStock: 35,
    unit: 'packets',
    reorderThreshold: 10,
  },
  {
    productName: 'Wheat flour (1 kg)',
    category: 'Grains & Staples',
    sellingPrice: 45,
    purchaseCost: 35,
    availableStock: 25,
    unit: 'kg',
    reorderThreshold: 8,
  },
  {
    productName: 'Tea powder (250 g)',
    category: 'Beverages',
    sellingPrice: 120,
    purchaseCost: 95,
    availableStock: 20,
    unit: 'packs',
    reorderThreshold: 6,
  },
];

/**
 * Seeds demo user, Demo Retail Store business, and initial sample products
 * ONLY when the database does not yet contain a business or products.
 * Safe across repeated server restarts.
 */
async function ensureDemoDataSeeded() {
  let user = await User.findOne({ email: DEMO_EMAIL }).select('+passwordHash');
  if (!user) {
    const legacyUser = await User.findOne({ email: null }).select('+passwordHash');
    if (legacyUser) {
      legacyUser.email = DEMO_EMAIL;
      legacyUser.phone = legacyUser.phone || '+91 98000 00000';
      if (!legacyUser.passwordHash) {
        legacyUser.passwordHash = hashPassword(DEMO_DEFAULT_PASS);
      }
      await legacyUser.save();
      user = legacyUser;
    } else {
      user = await User.create({
        name: 'Demo Store Owner',
        email: DEMO_EMAIL,
        phone: '+91 98000 00000',
        passwordHash: hashPassword(DEMO_DEFAULT_PASS),
        preferredLanguage: 'en-IN',
      });
    }
  } else if (!user.passwordHash) {
    user.passwordHash = hashPassword(DEMO_DEFAULT_PASS);
    await user.save();
  }

  let business = await Business.findOne({ ownerId: user._id });
  if (!business) {
    const legacyBusiness = await Business.findOne({ isDemo: true });
    if (legacyBusiness) {
      legacyBusiness.ownerId = user._id;
      await legacyBusiness.save();
      business = legacyBusiness;
    } else {
      business = await Business.create({
        shopName: 'Demo Retail Store',
        businessCategory: 'Grocery & Provision Store',
        location: 'Bengaluru, India',
        currency: 'INR',
        currencySymbol: '₹',
        isDemo: true,
        ownerId: user._id,
      });
    }
  }

  const existingProductCount = await Product.countDocuments({ businessId: business._id });
  let seededProducts = false;

  if (existingProductCount === 0) {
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
      note: 'Initial demonstration inventory seeded',
    }));

    await InventoryMovement.insertMany(movements);
    seededProducts = true;
  }

  return { user, business, seededProducts };
}

if (require.main === module) {
  (async () => {
    try {
      await connectDatabase();
      const result = await ensureDemoDataSeeded();
      console.log(
        result.seededProducts
          ? `Seeded Demo Retail Store with ${DEMO_PRODUCTS.length} sample products.`
          : 'Database already initialized. Skipping duplicate demo seeding.'
      );
      await mongoose.disconnect();
      process.exit(0);
    } catch (error) {
      console.error('Failed to seed demo data:', error);
      process.exit(1);
    }
  })();
}

module.exports = {
  DEMO_PRODUCTS,
  ensureDemoDataSeeded,
};
