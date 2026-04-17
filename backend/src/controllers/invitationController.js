const { nanoid }  = require('nanoid');
const Invitation  = require('../models/Invitation');
const Template    = require('../models/Template');
const { asyncHandler, AppError } = require('../utils/index');

// GET /api/invitations
const getMyInvitations = asyncHandler(async (req, res) => {
  const invitations = await Invitation.find({ userId: req.user._id })
    .populate('templateId', 'name slug thumbnail category colorPalette')
    .populate('rsvpCount')
    .sort('-createdAt');
  res.json({ success: true, count: invitations.length, invitations });
});

// GET /api/invitations/:id  (owner only)
const getInvitation = asyncHandler(async (req, res) => {
  const invitation = await Invitation.findOne({ _id: req.params.id, userId: req.user._id })
    .populate('templateId')
    .populate('rsvpCount');
  if (!invitation) throw new AppError('Invitation not found.', 404);
  res.json({ success: true, invitation });
});

// GET /api/invitations/public/:shareableId  (public)
const getPublicInvitation = asyncHandler(async (req, res) => {
  const invitation = await Invitation.findOne({
    shareableId: req.params.shareableId,
    status: 'published',
  }).populate('templateId');

  if (!invitation) throw new AppError('Invitation not found or not yet published.', 404);

  // Password protection check
  if (invitation.settings?.passwordProtected) {
    const { password } = req.query;
    if (!password || password !== invitation.settings.password) {
      return res.status(401).json({
        success: false, message: 'This invitation is password protected.', passwordRequired: true,
      });
    }
  }

  // Increment views (fire and forget)
  Invitation.findByIdAndUpdate(invitation._id, {
    $inc: { 'analytics.views': 1 },
    $set: { 'analytics.lastViewedAt': new Date() },
  }).exec();

  res.json({ success: true, invitation });
});

// POST /api/invitations
const createInvitation = asyncHandler(async (req, res) => {
  const { templateId, title, content } = req.body;
  if (!templateId)        throw new AppError('Template ID is required.', 400);
  if (!title?.trim())     throw new AppError('Title is required.', 400);

  const template = await Template.findById(templateId);
  if (!template) throw new AppError('Template not found.', 404);

  const invitation = await Invitation.create({
    userId:      req.user._id,
    templateId,
    title:       title.trim(),
    shareableId: nanoid(10),
    content:     content || {},
  });

  await invitation.populate('templateId', 'name slug thumbnail category colorPalette');
  res.status(201).json({ success: true, invitation });
});

// PUT /api/invitations/:id
const updateInvitation = asyncHandler(async (req, res) => {
  const inv = await Invitation.findOne({ _id: req.params.id, userId: req.user._id });
  if (!inv) throw new AppError('Invitation not found.', 404);

  const ALLOWED = ['title', 'content', 'music', 'settings'];
  const updates = {};
  ALLOWED.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const updated = await Invitation.findByIdAndUpdate(
    req.params.id, updates, { new: true, runValidators: true }
  ).populate('templateId', 'name slug thumbnail category colorPalette');

  res.json({ success: true, invitation: updated });
});

// PATCH /api/invitations/:id/status
const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['draft','published','archived'].includes(status)) throw new AppError('Invalid status.', 400);

  const invitation = await Invitation.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { status },
    { new: true }
  );
  if (!invitation) throw new AppError('Invitation not found.', 404);
  res.json({ success: true, invitation });
});

// DELETE /api/invitations/:id
const deleteInvitation = asyncHandler(async (req, res) => {
  const inv = await Invitation.findOne({ _id: req.params.id, userId: req.user._id });
  if (!inv) throw new AppError('Invitation not found.', 404);
  await inv.deleteOne();
  res.json({ success: true, message: 'Invitation deleted.' });
});

module.exports = {
  getMyInvitations, getInvitation, getPublicInvitation,
  createInvitation, updateInvitation, updateStatus, deleteInvitation,
};
