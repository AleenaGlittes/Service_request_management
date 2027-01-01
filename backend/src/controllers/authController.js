const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');
const { COOKIE_NAME } = require('../utils/constants');
const { getCookieOptions, getClearCookieOptions } = require('../utils/jwt');

const login = asyncHandler(async (req, res) => {
  const { token, user } = await authService.loginUser(req.body);

  res.cookie(COOKIE_NAME, token, getCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    user,
  });
});

const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(COOKIE_NAME, getClearCookieOptions());

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getAuthenticatedUser(req.user._id);

  res.status(200).json({
    success: true,
    user,
  });
});

module.exports = {
  login,
  logout,
  getMe,
};
