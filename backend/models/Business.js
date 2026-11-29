const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema(
  {
    shopName: {
      type: String,
      required: true,
      trim: true,
      default: 'Demo Retail Store',
    },
    businessCategory: {
      type: String,
      required: true,
      trim: true,
      default: 'Grocery & Provision Store',
    },
    location: {
      type: String,
      required: true,
      trim: true,
      default: 'Bengaluru, India',
    },
    currency: {
      type: String,
      required: true,
      trim: true,
      default: 'INR',
    },
    currencySymbol: {
      type: String,
      default: '₹',
    },
    isDemo: {
      type: Boolean,
      default: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model('Business', businessSchema);
