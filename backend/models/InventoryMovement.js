const mongoose = require('mongoose');

const inventoryMovementSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    productName: {
      type: String,
      required: true,
      trim: true,
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    movementType: {
      type: String,
      enum: ['INITIAL', 'SALE', 'RESTOCK', 'ADJUSTMENT'],
      required: true,
    },
    previousStock: {
      type: Number,
      required: true,
      min: 0,
    },
    quantityChanged: {
      type: Number,
      required: true,
    },
    updatedStock: {
      type: Number,
      required: true,
      min: 0,
    },
    relatedTransactionId: {
      type: String,
      default: null,
      index: true,
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    versionKey: false,
  }
);

module.exports = mongoose.model('InventoryMovement', inventoryMovementSchema);
