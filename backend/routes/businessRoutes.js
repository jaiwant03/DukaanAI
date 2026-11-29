const express = require('express');
const {
  getBusinessSettings,
  updateBusinessSettings,
} = require('../controllers/businessController');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', getBusinessSettings);
router.put('/', updateBusinessSettings);

module.exports = router;
