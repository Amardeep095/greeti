const mongoose = require('mongoose');

const RSVPSchema = new mongoose.Schema(
  {
    invitationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invitation', required: true, index: true },
    guestName:    { type: String, required: [true, 'Guest name is required'], trim: true, maxlength: 80 },
    email:        { type: String, lowercase: true, trim: true, default: '' },
    phone:        { type: String, trim: true, default: '' },
    attending:    { type: String, enum: ['yes','no','maybe'], required: [true, 'Attendance is required'] },
    guestCount:   { type: Number, default: 1, min: 1, max: 15 },
    events:       [{ type: String }],
    dietaryPreferences: {
      type: String,
      enum: ['vegetarian','vegan','non-vegetarian','jain','no-preference',''],
      default: '',
    },
    message:      { type: String, maxlength: 500, default: '' },
    submittedAt:  { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Sparse index: only index docs where email exists, allow multiple docs without email
RSVPSchema.index({ invitationId: 1, email: 1 }, { sparse: true });

module.exports = mongoose.model('RSVP', RSVPSchema);
