const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

const signup = asyncHandler(async (req, res) => {
  const result = await authService.signup(req.body);
  res.status(201).json({
    success: true,
    message: 'Account and store created successfully.',
    data: result,
  });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  res.json({
    success: true,
    message: 'Signed in successfully.',
    data: result,
  });
});

const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.auth?.tokenHash);
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: authService.sanitizeUser(req.auth.user),
      business: req.auth.business,
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const updated = await authService.updateAccountProfile({
    userId: req.auth.userId,
    businessId: req.auth.businessId,
    ...req.body,
  });
  res.json({
    success: true,
    message: 'Profile and account settings updated.',
    data: updated,
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const info = await authService.requestForgotPasswordInfo(req.body?.email);
  res.json({
    success: true,
    data: info,
  });
});

module.exports = {
  signup,
  login,
  logout,
  getMe,
  updateProfile,
  forgotPassword,
};
