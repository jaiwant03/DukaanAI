const express = require('express');
const {
  listConversations,
  createConversation,
  getConversation,
  appendMessages,
  updateMessage,
  clearConversation,
  deleteConversation,
} = require('../controllers/conversationController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', listConversations);
router.post('/', createConversation);
router.get('/:id', getConversation);
router.post('/:id/messages', appendMessages);
router.patch('/:id/messages/:messageId', updateMessage);
router.put('/:id/clear', clearConversation);
router.delete('/:id', deleteConversation);

module.exports = router;
