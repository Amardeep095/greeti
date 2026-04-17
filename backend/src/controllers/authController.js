const { body } = require('express-validator');
const User     = require('../models/User');
const { sendTokenResponse, asyncHandler, AppError } = require('../utils/index');

// @desc   Register
// @route  POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) throw new AppError('An account with this email already exists.', 400);
  const user = await User.create({ name, email, password });
  sendTokenResponse(user, 201, res);
});

// @desc   Login
// @route  POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }
  if (!user.isActive) throw new AppError('Account deactivated. Contact support.', 401);
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });
  sendTokenResponse(user, 200, res);
});

// @desc   Get current user
// @route  GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('invitationCount');
  res.json({ success: true, user });
});

// @desc   Update profile
// @route  PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  if (req.body.name) updates.name = req.body.name.trim();
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, user });
});

// @desc   Change password
// @route  PUT /api/auth/password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError('Both current and new password are required.', 400);
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new AppError('Current password is incorrect.', 400);
  if (newPassword.length < 6) throw new AppError('New password must be at least 6 characters.', 400);
  user.password = newPassword;
  await user.save();
  sendTokenResponse(user, 200, res);
});

// Validation rules
const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { register, login, getMe, updateProfile, changePassword, registerValidation, loginValidation };
