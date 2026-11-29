const express = require('express');
const {
  processCommand,
  processQuestion,
  getAssistantStatus,
  testOptionalAi,
} = require('../controllers/assistantController');

const router = express.Router();

router.post('/command', processCommand);
router.post('/question', processQuestion);
router.get('/status', getAssistantStatus);
router.post('/test-ai', testOptionalAi);

module.exports = router;
