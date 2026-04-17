const mongoose = require('mongoose');

const TemplateSchema = new mongoose.Schema(
  {
    name:     { type: String, required: [true, 'Template name is required'], trim: true, unique: true },
    slug:     { type: String, required: true, unique: true, lowercase: true },
    category: { type: String, enum: ['royal','floral','festive','minimal','cinematic'], required: true },
    description:  { type: String, default: '' },
    thumbnail:    { type: String, default: '' },
    isPremium:    { type: Boolean, default: false },
    isActive:     { type: Boolean, default: true },
    colorPalette: {
      primary:    { type: String, default: '#C9963A' },
      secondary:  { type: String, default: '#7D1C1C' },
      accent:     { type: String, default: '#E8C97A' },
      background: { type: String, default: '#1A0808' },
      text:       { type: String, default: '#FBF6EE' },
    },
    animations: {
      type:      { type: String, default: 'parallax' },
      speed:     { type: String, enum: ['slow','smooth','fast'], default: 'smooth' },
      particles: { type: Boolean, default: false },
      parallax:  { type: Boolean, default: true },
    },
    sections: [{
      id:             { type: String, required: true },
      type:           { type: String, enum: ['hero','story','events','gallery','countdown','venue','rsvp'], required: true },
      order:          { type: Number, required: true },
      defaultContent: { type: mongoose.Schema.Types.Mixed, default: {} },
      isOptional:     { type: Boolean, default: false },
      _id:            false,
    }],
    colorThemes: [{
      name: String, primary: String, secondary: String,
      accent: String, background: String, text: String,
      _id: false,
    }],
    tags:       [{ type: String }],
    usageCount: { type: Number, default: 0 },
    createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

TemplateSchema.index({ category: 1, isActive: 1 });
TemplateSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Template', TemplateSchema);
