const mongoose = require('mongoose');

const InvitationSchema = new mongoose.Schema(
  {
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User',     required: true, index: true },
    templateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Template', required: true },
    title: {
      type:      String,
      required:  [true, 'Title is required'],
      trim:      true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    shareableId: { type: String, unique: true, required: true, index: true },
    status:      { type: String, enum: ['draft','published','archived'], default: 'draft' },

    content: {
      names: {
        person1:       { type: String, default: '' },
        person1Family: { type: String, default: '' },
        person2:       { type: String, default: '' },
        person2Family: { type: String, default: '' },
      },
      dates: {
        wedding:   { type: Date },
        mehendi:   { type: Date },
        sangeet:   { type: Date },
        reception: { type: Date },
      },
      story: { type: String, default: '', maxlength: 2000 },
      events: [{
        name:    String, date: Date, time: String,
        venue:   String, address: String, mapLink: String,
        _id: false,
      }],
      gallery: [{
        url: { type: String, required: true },
        publicId: String, caption: { type: String, default: '' },
        order: { type: Number, default: 0 }, _id: false,
      }],
      colors: { primary: String, secondary: String, accent: String, background: String, text: String },
      hashtag:       { type: String, default: '' },
      customMessage: { type: String, default: '' },
    },

    music: {
      url:      { type: String, default: '' },
      publicId: { type: String, default: '' },
      name:     { type: String, default: '' },
      autoPlay: { type: Boolean, default: false },
    },

    settings: {
      rsvpEnabled:       { type: Boolean, default: true  },
      rsvpDeadline:      { type: Date },
      showCountdown:     { type: Boolean, default: true  },
      showGallery:       { type: Boolean, default: true  },
      passwordProtected: { type: Boolean, default: false },
      password:          { type: String, select: false   },
    },

    analytics: {
      views:       { type: Number, default: 0 },
      lastViewedAt:{ type: Date },
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Virtual: RSVP count
InvitationSchema.virtual('rsvpCount', {
  ref: 'RSVP', localField: '_id', foreignField: 'invitationId', count: true,
});

InvitationSchema.index({ shareableId: 1, status: 1 });
InvitationSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Invitation', InvitationSchema);
