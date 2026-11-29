const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    normalizedName: {
      type: String,
      trim: true,
      lowercase: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'Groceries',
    },
    sellingPrice: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Selling price cannot be negative'],
    },
    purchaseCost: {
      type: Number,
      required: [true, 'Purchase cost is required'],
      min: [0, 'Purchase cost cannot be negative'],
    },
    availableStock: {
      type: Number,
      required: [true, 'Available stock is required'],
      min: [0, 'Available stock cannot be negative'],
      default: 0,
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      trim: true,
      default: 'units',
    },
    reorderThreshold: {
      type: Number,
      required: true,
      min: [0, 'Reorder threshold cannot be negative'],
      default: 10,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

productSchema.index({ businessId: 1, normalizedName: 1 }, { unique: true });

productSchema.pre('validate', function syncNormalizedName(next) {
  if (this.productName) {
    this.normalizedName = this.productName.trim().toLowerCase();
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
