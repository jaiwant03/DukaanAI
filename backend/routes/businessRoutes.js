const express = require('express');
const {
  getBusinessSettings,
  updateBusinessSettings,
} = require('../controllers/businessController');

const router = express.Router();

router.get('/', getBusinessSettings);
router.put('/', updateBusinessSettings);

module.exports = router;
