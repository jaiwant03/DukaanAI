const crypto = require('crypto');
const Conversation = require('../models/Conversation');
const AppError = require('../utils/apiError');

function deriveTitleFromMessage(text) {
  const clean = String(text || '').trim().replace(/\s+/g, ' ');
  if (!clean) return 'New Conversation';
  return clean.length > 46 ? `${clean.slice(0, 43)}...` : clean;
}

async function listConversations({ userId, businessId }) {
  return Conversation.find({ userId, businessId })
    .select('title updatedAt createdAt messages')
    .sort({ updatedAt: -1 })
    .limit(30)
    .lean()
    .then((docs) =>
      docs.map((doc) => ({
        _id: doc._id,
        title: doc.title,
        messageCount: doc.messages?.length || 0,
        lastMessage:
          doc.messages && doc.messages.length > 0
            ? doc.messages[doc.messages.length - 1].content
            : '',
        updatedAt: doc.updatedAt,
        createdAt: doc.createdAt,
      }))
    );
}

async function createConversation({ userId, businessId, title = 'New Conversation' }) {
  const doc = await Conversation.create({
    userId,
    businessId,
    title: String(title || 'New Conversation').trim() || 'New Conversation',
    messages: [],
  });
  return doc.toObject();
}

async function getConversation(conversationId, { userId, businessId }) {
  const conv = await Conversation.findOne({
    _id: conversationId,
    userId,
    businessId,
  }).lean();

  if (!conv) {
    throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
  }

  return conv;
}

async function appendMessages(conversationId, messages, { userId, businessId }) {
  const conv = await Conversation.findOne({
    _id: conversationId,
    userId,
    businessId,
  });

  if (!conv) {
    throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
  }

  const normalized = (Array.isArray(messages) ? messages : [messages]).map((msg) => ({
    id: msg.id || crypto.randomUUID(),
    role: msg.role === 'user' ? 'user' : 'assistant',
    content: String(msg.content || ''),
    type: msg.type || 'text',
    inputSource: msg.inputSource || 'text',
    previewData: msg.previewData || null,
    saleData: msg.saleData || null,
    questionData: msg.questionData || null,
    timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
  }));

  conv.messages.push(...normalized);

  if (conv.title === 'New Conversation') {
    const firstUserMsg = conv.messages.find((m) => m.role === 'user');
    if (firstUserMsg) {
      conv.title = deriveTitleFromMessage(firstUserMsg.content);
    }
  }

  await conv.save();
  return conv.toObject();
}

async function updateMessageState(conversationId, messageId, patch, { userId, businessId }) {
  const conv = await Conversation.findOne({
    _id: conversationId,
    userId,
    businessId,
  });

  if (!conv) {
    throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
  }

  const target = conv.messages.find((m) => m.id === messageId);
  if (!target) {
    throw new AppError('Message not found in conversation.', 404, 'MESSAGE_NOT_FOUND');
  }

  if (patch.type) target.type = patch.type;
  if (patch.content !== undefined) target.content = patch.content;
  if (patch.previewData !== undefined) target.previewData = patch.previewData;
  if (patch.saleData !== undefined) target.saleData = patch.saleData;

  conv.markModified('messages');
  await conv.save();
  return conv.toObject();
}

async function clearConversation(conversationId, { userId, businessId }) {
  const conv = await Conversation.findOneAndUpdate(
    { _id: conversationId, userId, businessId },
    { $set: { messages: [], title: 'New Conversation' } },
    { new: true }
  ).lean();

  if (!conv) {
    throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
  }
  return conv;
}

async function deleteConversation(conversationId, { userId, businessId }) {
  const deleted = await Conversation.findOneAndDelete({
    _id: conversationId,
    userId,
    businessId,
  }).lean();

  if (!deleted) {
    throw new AppError('Conversation not found.', 404, 'CONVERSATION_NOT_FOUND');
  }
  return deleted;
}

module.exports = {
  listConversations,
  createConversation,
  getConversation,
  appendMessages,
  updateMessageState,
  clearConversation,
  deleteConversation,
};
