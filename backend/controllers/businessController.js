const asyncHandler = require('../utils/asyncHandler');
const Business = require('../models/Business');
const User = require('../models/User');
const { getPrimaryBusiness } = require('../services/inventoryService');

const getBusinessSettings = asyncHandler(async (_req, res) => {
  const business = await getPrimaryBusiness();
  const user = await User.findOne().sort({ createdAt: 1 }).lean();

  res.json({
    success: true,
    data: {
      business,
      user,
    },
  });
});

const updateBusinessSettings = asyncHandler(async (req, res) => {
  const business = await getPrimaryBusiness();
  const user = await User.findOne().sort({ createdAt: 1 });

  const allowedBusinessFields = ['shopName', 'businessCategory', 'location'];
  for (const field of allowedBusinessFields) {
    if (req.body[field] !== undefined && String(req.body[field]).trim()) {
      business[field] = String(req.body[field]).trim();
    }
  }
  await business.save();

  if (user) {
    if (req.body.ownerName !== undefined && String(req.body.ownerName).trim()) {
      user.name = String(req.body.ownerName).trim();
    }
    if (
      req.body.preferredLanguage !== undefined &&
      ['en-IN', 'hi-IN', 'ta-IN'].includes(req.body.preferredLanguage)
    ) {
      user.preferredLanguage = req.body.preferredLanguage;
    }
    await user.save();
  }

  res.json({
    success: true,
    message: 'Store settings updated.',
    data: {
      business,
      user,
    },
  });
});

module.exports = {
  getBusinessSettings,
  updateBusinessSettings,
};
