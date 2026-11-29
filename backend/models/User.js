const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      default: 'Shop Owner',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },
    preferredLanguage: {
      type: String,
      enum: ['en-IN', 'hi-IN', 'ta-IN'],
      default: 'en-IN',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

module.exports = mongoose.model('User', userSchema);
