const express = require('express');
const {
  processCommand,
  processQuestion,
  getAssistantStatus,
  testOptionalAi,
} = require('../controllers/assistantController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.post('/command', processCommand);
router.post('/question', processQuestion);
router.get('/status', getAssistantStatus);
router.post('/test-ai', testOptionalAi);

module.exports = router;
