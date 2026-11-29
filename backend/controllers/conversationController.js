const asyncHandler = require('../utils/asyncHandler');
const conversationService = require('../services/conversationService');

const listConversations = asyncHandler(async (req, res) => {
  const items = await conversationService.listConversations({
    userId: req.auth.userId,
    businessId: req.auth.businessId,
  });
  res.json({ success: true, data: items });
});

const createConversation = asyncHandler(async (req, res) => {
  const conv = await conversationService.createConversation({
    userId: req.auth.userId,
    businessId: req.auth.businessId,
    title: req.body?.title,
  });
  res.status(201).json({ success: true, data: conv });
});

const getConversation = asyncHandler(async (req, res) => {
  const conv = await conversationService.getConversation(req.params.id, {
    userId: req.auth.userId,
    businessId: req.auth.businessId,
  });
  res.json({ success: true, data: conv });
});

const appendMessages = asyncHandler(async (req, res) => {
  const conv = await conversationService.appendMessages(
    req.params.id,
    req.body?.messages || req.body,
    {
      userId: req.auth.userId,
      businessId: req.auth.businessId,
    }
  );
  res.json({ success: true, data: conv });
});

const updateMessage = asyncHandler(async (req, res) => {
  const conv = await conversationService.updateMessageState(
    req.params.id,
    req.params.messageId,
    req.body || {},
    {
      userId: req.auth.userId,
      businessId: req.auth.businessId,
    }
  );
  res.json({ success: true, data: conv });
});

const clearConversation = asyncHandler(async (req, res) => {
  const conv = await conversationService.clearConversation(req.params.id, {
    userId: req.auth.userId,
    businessId: req.auth.businessId,
  });
  res.json({ success: true, data: conv });
});

const deleteConversation = asyncHandler(async (req, res) => {
  await conversationService.deleteConversation(req.params.id, {
    userId: req.auth.userId,
    businessId: req.auth.businessId,
  });
  res.json({ success: true, message: 'Conversation deleted.' });
});

module.exports = {
  listConversations,
  createConversation,
  getConversation,
  appendMessages,
  updateMessage,
  clearConversation,
  deleteConversation,
};
