#!/usr/bin/env node
/**
 * Seed script — loads all 20 templates into MongoDB
 * Usage: cd backend && npm run seed
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const mongoose = require('mongoose');

// Inline connect (don't reuse src/config/db to keep seed self-contained)
async function connect() {
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI not set. Copy .env.example → .env and fill values.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ MongoDB connected');
}

// Inline Template model (avoids import path issues)
const TemplateSchema = new mongoose.Schema({
  name:        { type: String, required: true, unique: true },
  slug:        { type: String, required: true, unique: true },
  category:    { type: String, enum: ['royal','floral','festive','minimal','cinematic'], required: true },
  description: String,
  thumbnail:   { type: String, default: '' },
  isPremium:   { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  colorPalette: {
    primary: String, secondary: String, accent: String, background: String, text: String,
  },
  animations: {
    type:      { type: String, default: 'parallax' },
    speed:     { type: String, default: 'smooth' },
    particles: { type: Boolean, default: false },
    parallax:  { type: Boolean, default: true },
  },
  sections: [{
    id:             String,
    type:           { type: String, enum: ['hero','story','events','gallery','countdown','venue','rsvp'] },
    order:          Number,
    defaultContent: mongoose.Schema.Types.Mixed,
    isOptional:     { type: Boolean, default: false },
  }],
  colorThemes: [{ name: String, primary: String, secondary: String, accent: String, background: String, text: String }],
  tags:        [String],
  usageCount:  { type: Number, default: 0 },
}, { timestamps: true });

const Template = mongoose.models.Template || mongoose.model('Template', TemplateSchema);

// ── Template data ─────────────────────────────────────────────
const defaultSections = (extras = []) => [
  { id: 'hero',      type: 'hero',      order: 1 },
  { id: 'story',     type: 'story',     order: 2 },
  { id: 'events',    type: 'events',    order: 3 },
  { id: 'gallery',   type: 'gallery',   order: 4 },
  { id: 'countdown', type: 'countdown', order: 5 },
  { id: 'venue',     type: 'venue',     order: 6 },
  { id: 'rsvp',      type: 'rsvp',      order: 7 },
  ...extras,
];

const TEMPLATES = [
  // ── ROYAL ────────────────────────────────────────────────────
  {
    name: 'Royal Palace Wedding', slug: 'royal-palace-wedding', category: 'royal',
    description: 'Opulent crimson & gold with floating particles, majestic parallax and cinematic typography.',
    isPremium: false,
    colorPalette: { primary:'#C9963A', secondary:'#7D1C1C', accent:'#E8C97A', background:'#0d0404', text:'#FBF6EE' },
    animations: { type:'parallax', speed:'smooth', particles:true, parallax:true },
    tags: ['wedding','royal','gold','particles','luxury'],
    sections: defaultSections(),
  },
  {
    name: 'Mughal Elegance', slug: 'mughal-elegance', category: 'royal',
    description: 'Symmetrical arches, jewel-tone depths and Mughal architectural motifs in deep teal and gold.',
    isPremium: true,
    colorPalette: { primary:'#D4AF37', secondary:'#1A4A3A', accent:'#8FBC8F', background:'#0d2137', text:'#F5F0E0' },
    animations: { type:'parallax', speed:'smooth', particles:true, parallax:true },
    tags: ['mughal','architecture','teal','gold','symmetry'],
    sections: defaultSections(),
  },
  {
    name: 'Maharaja Scroll', slug: 'maharaja-scroll', category: 'royal',
    description: 'Horizontal parallax storytelling that unrolls like a royal proclamation scroll.',
    isPremium: true,
    colorPalette: { primary:'#C9963A', secondary:'#5C1818', accent:'#F0D080', background:'#1a0808', text:'#FBF6EE' },
    animations: { type:'scroll-story', speed:'slow', particles:false, parallax:true },
    tags: ['scroll','parallax','storytelling','procession'],
    sections: defaultSections(),
  },
  {
    name: 'Velvet Night Wedding', slug: 'velvet-night-wedding', category: 'royal',
    description: 'Cinematic black, deep gold and emerald accents. Dark luxury that commands attention.',
    isPremium: true,
    colorPalette: { primary:'#C9963A', secondary:'#1A4A3A', accent:'#E8C97A', background:'#050505', text:'#F0EBE0' },
    animations: { type:'fade-blur', speed:'smooth', particles:true, parallax:true },
    tags: ['dark','velvet','cinematic','luxury','night'],
    sections: defaultSections(),
  },
  {
    name: 'Elephant Procession', slug: 'elephant-procession', category: 'royal',
    description: 'Animated royal baraat entry with procession storytelling and festive grandeur.',
    isPremium: false,
    colorPalette: { primary:'#D4AF37', secondary:'#8B1A1A', accent:'#FF8C00', background:'#1a0a00', text:'#FFF8E7' },
    animations: { type:'entry-sequence', speed:'smooth', particles:true, parallax:true },
    tags: ['baraat','procession','festive','elephant'],
    sections: defaultSections(),
  },
  // ── FLORAL ───────────────────────────────────────────────────
  {
    name: 'Pastel Floral Romance', slug: 'pastel-floral-romance', category: 'floral',
    description: 'Blush and champagne with delicate botanical illustrations and gentle floating animations.',
    isPremium: false,
    colorPalette: { primary:'#C06080', secondary:'#E8A0B0', accent:'#F5D0D8', background:'#FDF5F7', text:'#3A1525' },
    animations: { type:'float', speed:'slow', particles:true, parallax:true },
    tags: ['pastel','floral','romantic','blush','botanical'],
    sections: defaultSections(),
  },
  {
    name: 'Marigold Haldi Theme', slug: 'marigold-haldi-theme', category: 'floral',
    description: 'Vibrant saffron and turmeric palette celebrating the joyous Haldi ceremony.',
    isPremium: false,
    colorPalette: { primary:'#FF8C00', secondary:'#FFD700', accent:'#FF6347', background:'#FFF8E1', text:'#3E2000' },
    animations: { type:'bounce-float', speed:'fast', particles:true, parallax:false },
    tags: ['haldi','marigold','saffron','yellow','ceremony'],
    sections: defaultSections(),
  },
  {
    name: 'Jasmine Garden Wedding', slug: 'jasmine-garden-wedding', category: 'floral',
    description: 'Ivory and white with trailing jasmine motifs. Pure elegance with an Indian soul.',
    isPremium: true,
    colorPalette: { primary:'#8A7A60', secondary:'#B5A882', accent:'#E8E0CC', background:'#FAFAF5', text:'#2A2018' },
    animations: { type:'fade-up', speed:'slow', particles:false, parallax:true },
    tags: ['jasmine','ivory','white','garden','minimal'],
    sections: defaultSections(),
  },
  {
    name: 'Sunset Love Story', slug: 'sunset-love-story', category: 'floral',
    description: 'Warm amber and rose tones that shift like a golden hour sky. Romantic and cinematic.',
    isPremium: false,
    colorPalette: { primary:'#E87040', secondary:'#C85878', accent:'#FFB347', background:'#1a0a05', text:'#FFF0E0' },
    animations: { type:'parallax', speed:'smooth', particles:true, parallax:true },
    tags: ['sunset','golden','romantic','amber','outdoor'],
    sections: defaultSections(),
  },
  {
    name: 'Minimal Floral Luxury', slug: 'minimal-floral-luxury', category: 'floral',
    description: 'Restraint as luxury. Sparse botanical elements on cream — elegance through breathing space.',
    isPremium: true,
    colorPalette: { primary:'#7A6A50', secondary:'#A09070', accent:'#D4C8A8', background:'#FEFCF7', text:'#1A1410' },
    animations: { type:'fade-up', speed:'slow', particles:false, parallax:false },
    tags: ['minimal','luxury','cream','botanical','whitespace'],
    sections: defaultSections(),
  },
  // ── FESTIVE ──────────────────────────────────────────────────
  {
    name: 'Mehndi Party Vibes', slug: 'mehndi-party-vibes', category: 'festive',
    description: 'Bright colors, confetti bursts and energetic animations for your Mehendi celebration.',
    isPremium: false,
    colorPalette: { primary:'#E91E8C', secondary:'#FF6F00', accent:'#7B1FA2', background:'#FFF3E0', text:'#1A0A00' },
    animations: { type:'confetti', speed:'fast', particles:true, parallax:false },
    tags: ['mehndi','confetti','colorful','fun','party'],
    sections: defaultSections(),
  },
  {
    name: 'Sangeet Night Neon', slug: 'sangeet-night-neon', category: 'festive',
    description: 'Dark background, electric neon accents and dance-floor energy. Built for the night.',
    isPremium: true,
    colorPalette: { primary:'#00E5FF', secondary:'#E040FB', accent:'#76FF03', background:'#050510', text:'#FFFFFF' },
    animations: { type:'neon-pulse', speed:'fast', particles:true, parallax:false },
    tags: ['sangeet','neon','dark','dance','night'],
    sections: defaultSections(),
  },
  {
    name: 'Bollywood Style Invite', slug: 'bollywood-style-invite', category: 'festive',
    description: 'Bold, dramatic, unapologetically filmy. Grand Bollywood cinema translated to a wedding invite.',
    isPremium: false,
    colorPalette: { primary:'#FFD700', secondary:'#B71C1C', accent:'#FF6F00', background:'#0A0005', text:'#FFF8E1' },
    animations: { type:'cinematic-reveal', speed:'smooth', particles:true, parallax:true },
    tags: ['bollywood','filmy','dramatic','cinema','grand'],
    sections: defaultSections(),
  },
  {
    name: 'Color Splash Celebration', slug: 'color-splash-celebration', category: 'festive',
    description: 'Holi-inspired color explosion with dynamic particle systems and pure joyful typography.',
    isPremium: false,
    colorPalette: { primary:'#E91E63', secondary:'#FF5722', accent:'#2196F3', background:'#FFFFFF', text:'#1A1A1A' },
    animations: { type:'holi-burst', speed:'fast', particles:true, parallax:false },
    tags: ['holi','colors','celebration','splash','joyful'],
    sections: defaultSections(),
  },
  // ── MINIMAL ──────────────────────────────────────────────────
  {
    name: 'Minimal Ganesha Theme', slug: 'minimal-ganesha-theme', category: 'minimal',
    description: 'Clean lines and sacred geometry centered on an elegant Ganesha in gold. Auspicious and modern.',
    isPremium: false,
    colorPalette: { primary:'#C9963A', secondary:'#8B4513', accent:'#F5E6C0', background:'#FEFCF7', text:'#1A1410' },
    animations: { type:'fade-up', speed:'slow', particles:false, parallax:false },
    tags: ['ganesha','sacred','minimal','spiritual','gold'],
    sections: defaultSections(),
  },
  {
    name: 'Islamic Nikah Elegant', slug: 'islamic-nikah-elegant', category: 'minimal',
    description: 'Geometric Islamic patterns in emerald and gold. Dignified, beautiful, and deeply meaningful.',
    isPremium: false,
    colorPalette: { primary:'#D4AF37', secondary:'#1B5E20', accent:'#A5D6A7', background:'#0A1A0A', text:'#F5F5E8' },
    animations: { type:'geometric-reveal', speed:'smooth', particles:false, parallax:false },
    tags: ['nikah','islamic','geometric','emerald','elegant'],
    sections: defaultSections(),
  },
  {
    name: 'White & Gold Minimal', slug: 'white-gold-minimal', category: 'minimal',
    description: 'Pure restraint. White space, gold accents, serif typography. Less is infinitely more.',
    isPremium: true,
    colorPalette: { primary:'#C9963A', secondary:'#8A7A60', accent:'#E8D8A0', background:'#FFFFFF', text:'#1A1410' },
    animations: { type:'fade-up', speed:'slow', particles:false, parallax:false },
    tags: ['white','gold','minimal','luxury','clean'],
    sections: defaultSections(),
  },
  // ── CINEMATIC ────────────────────────────────────────────────
  {
    name: 'Video Background Love Story', slug: 'video-background-love-story', category: 'cinematic',
    description: 'Full-screen cinematic experience with your love story playing as a backdrop.',
    isPremium: true,
    colorPalette: { primary:'#C9963A', secondary:'#2C2C2C', accent:'#E8C97A', background:'#000000', text:'#FFFFFF' },
    animations: { type:'video-parallax', speed:'smooth', particles:true, parallax:true },
    tags: ['video','cinematic','love story','fullscreen','film'],
    sections: defaultSections(),
  },
  {
    name: 'Scroll Timeline Experience', slug: 'scroll-timeline-experience', category: 'cinematic',
    description: 'Your love story told through a scroll-based timeline with milestone animations.',
    isPremium: true,
    colorPalette: { primary:'#C9963A', secondary:'#4A2C6A', accent:'#E8C97A', background:'#0A0510', text:'#F0ECF8' },
    animations: { type:'scroll-timeline', speed:'smooth', particles:false, parallax:true },
    tags: ['timeline','scroll','story','milestones','cinematic'],
    sections: defaultSections(),
  },
  {
    name: 'Dark Mode Cinematic Wedding', slug: 'dark-mode-cinematic-wedding', category: 'cinematic',
    description: 'Award-winning dark aesthetic. Deep blacks, gold type, film-grain texture, cinematic pacing.',
    isPremium: true,
    colorPalette: { primary:'#C9963A', secondary:'#1A1A1A', accent:'#E8C97A', background:'#030303', text:'#E8E0D0' },
    animations: { type:'cinematic-fade', speed:'slow', particles:true, parallax:true },
    tags: ['dark','cinematic','film-grain','award','premium'],
    sections: defaultSections(),
  },
];

async function seed() {
  try {
    await connect();
    await Template.deleteMany({});
    console.log('🗑️  Cleared existing templates\n');

    const created = await Template.insertMany(TEMPLATES);
    console.log(`✅ Seeded ${created.length} templates:\n`);
    created.forEach(t => {
      const flag = t.isPremium ? '★' : ' ';
      console.log(`  ${flag} [${t.category.padEnd(9)}] ${t.name}`);
    });
    console.log('\n✨ Done! Run your backend and start creating invitations.\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
