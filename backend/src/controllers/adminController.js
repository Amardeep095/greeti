const Template   = require('../models/Template');
const User       = require('../models/User');
const Invitation = require('../models/Invitation');
const slugify    = require('slugify');
const { asyncHandler, AppError } = require('../utils/index');

// GET /api/admin/stats
const getStats = asyncHandler(async (req, res) => {
  const [users, templates, invitations, published] = await Promise.all([
    User.countDocuments(),
    Template.countDocuments({ isActive: true }),
    Invitation.countDocuments(),
    Invitation.countDocuments({ status: 'published' }),
  ]);
  const recentUsers = await User.find().sort('-createdAt').limit(5).select('name email createdAt role');
  res.json({ success: true, stats: { users, templates, invitations, publishedInvitations: published }, recentUsers });
});

// GET /api/admin/users
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort('-createdAt').select('-password');
  res.json({ success: true, count: users.length, users });
});

// PATCH /api/admin/users/:id/role
const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['user','admin'].includes(role)) throw new AppError('Role must be "user" or "admin".', 400);
  if (req.params.id === req.user._id.toString() && role !== 'admin')
    throw new AppError('You cannot remove your own admin role.', 400);
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
  if (!user) throw new AppError('User not found.', 404);
  res.json({ success: true, user });
});

// GET /api/admin/templates
const getAllTemplates = asyncHandler(async (req, res) => {
  const templates = await Template.find().sort('-createdAt').populate('createdBy', 'name email');
  res.json({ success: true, count: templates.length, templates });
});

// POST /api/admin/templates
const createTemplate = asyncHandler(async (req, res) => {
  if (!req.body.name?.trim()) throw new AppError('Template name is required.', 400);
  const slug = slugify(req.body.name, { lower: true, strict: true });
  const exists = await Template.findOne({ slug });
  if (exists) throw new AppError(`Template slug "${slug}" already exists.`, 400);
  const template = await Template.create({ ...req.body, slug, createdBy: req.user._id });
  res.status(201).json({ success: true, template });
});

// PUT /api/admin/templates/:id
const updateTemplate = asyncHandler(async (req, res) => {
  if (req.body.name) req.body.slug = slugify(req.body.name, { lower: true, strict: true });
  delete req.body.createdBy;
  const template = await Template.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!template) throw new AppError('Template not found.', 404);
  res.json({ success: true, template });
});

// DELETE /api/admin/templates/:id
const deleteTemplate = asyncHandler(async (req, res) => {
  const template = await Template.findById(req.params.id);
  if (!template) throw new AppError('Template not found.', 404);
  const inUse = await Invitation.countDocuments({ templateId: req.params.id });
  if (inUse > 0) {
    await Template.findByIdAndUpdate(req.params.id, { isActive: false });
    return res.json({ success: true, message: `Template deactivated (used by ${inUse} invitations).` });
  }
  await template.deleteOne();
  res.json({ success: true, message: 'Template deleted.' });
});

module.exports = { getStats, getAllUsers, updateUserRole, getAllTemplates, createTemplate, updateTemplate, deleteTemplate };
