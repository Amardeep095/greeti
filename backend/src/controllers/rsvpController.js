const RSVP       = require('../models/RSVP');
const Invitation = require('../models/Invitation');
const { asyncHandler, AppError } = require('../utils/index');

// POST /api/rsvp/:shareableId  (public)
const submitRSVP = asyncHandler(async (req, res) => {
  const invitation = await Invitation.findOne({
    shareableId: req.params.shareableId,
    status: 'published',
  });
  if (!invitation) throw new AppError('Invitation not found or not published.', 404);

  if (invitation.settings?.rsvpEnabled === false)
    throw new AppError('RSVPs are closed for this invitation.', 400);

  if (invitation.settings?.rsvpDeadline && new Date() > invitation.settings.rsvpDeadline)
    throw new AppError('RSVP deadline has passed.', 400);

  const { guestName, email, phone, attending, guestCount, dietaryPreferences, message } = req.body;
  if (!guestName?.trim()) throw new AppError('Guest name is required.', 400);
  if (!attending)          throw new AppError('Attendance status is required.', 400);

  // Upsert by email (update existing RSVP if same email)
  if (email?.trim()) {
    const existing = await RSVP.findOne({ invitationId: invitation._id, email: email.toLowerCase().trim() });
    if (existing) {
      const updated = await RSVP.findByIdAndUpdate(existing._id, {
        guestName, phone, attending,
        guestCount: guestCount || 1,
        dietaryPreferences: dietaryPreferences || '',
        message: message || '',
        submittedAt: new Date(),
      }, { new: true });
      return res.json({ success: true, message: 'RSVP updated!', rsvp: updated });
    }
  }

  const rsvp = await RSVP.create({
    invitationId:       invitation._id,
    guestName:          guestName.trim(),
    email:              email?.trim() || '',
    phone:              phone?.trim() || '',
    attending,
    guestCount:         parseInt(guestCount) || 1,
    dietaryPreferences: dietaryPreferences || '',
    message:            message || '',
  });

  res.status(201).json({ success: true, message: 'RSVP submitted! See you there! 🎉', rsvp });
});

// GET /api/rsvp/:id  (owner only)
const getInvitationRSVPs = asyncHandler(async (req, res) => {
  const invitation = await Invitation.findOne({ _id: req.params.id, userId: req.user._id });
  if (!invitation) throw new AppError('Invitation not found.', 404);

  const rsvps = await RSVP.find({ invitationId: invitation._id }).sort('-submittedAt');
  const yes   = rsvps.filter(r => r.attending === 'yes');
  const stats = {
    total:       rsvps.length,
    yes:         yes.length,
    no:          rsvps.filter(r => r.attending === 'no').length,
    maybe:       rsvps.filter(r => r.attending === 'maybe').length,
    totalGuests: yes.reduce((s, r) => s + (r.guestCount || 1), 0),
  };
  res.json({ success: true, stats, rsvps });
});

module.exports = { submitRSVP, getInvitationRSVPs };
