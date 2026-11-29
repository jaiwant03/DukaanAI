const express = require('express');
const {
  signup,
  login,
  logout,
  getMe,
  updateProfile,
  forgotPassword,
} = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireBodyFields } = require('../middleware/validateRequest');

const router = express.Router();

router.post('/signup', requireBodyFields(['fullName', 'shopName', 'email', 'password']), signup);
router.post('/login', requireBodyFields(['email', 'password']), login);
router.post('/forgot-password', requireBodyFields(['email']), forgotPassword);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, getMe);
router.put('/profile', requireAuth, updateProfile);

module.exports = router;
