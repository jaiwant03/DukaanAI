const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['text', 'sale_preview', 'sale_confirmed', 'sale_cancelled', 'question_answer', 'error'],
      default: 'text',
    },
    inputSource: {
      type: String,
      enum: ['voice', 'text', 'system'],
      default: 'text',
    },
    previewData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    saleData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    questionData: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const conversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    title: {
      type: String,
      trim: true,
      default: 'New Conversation',
    },
    messages: {
      type: [chatMessageSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model('Conversation', conversationSchema);
