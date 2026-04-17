// Template visual themes for card previews (slug → theme config)
export const TEMPLATE_THEMES = {
  'royal-palace-wedding':       { background: 'linear-gradient(160deg,#0d0404,#2a0808,#4a0a0a)', accent: '#C9963A', text: '#FBF6EE', icon: '🏰' },
  'mughal-elegance':            { background: 'linear-gradient(135deg,#0d2137,#1a4a3a,#2d6b52)',  accent: '#D4AF37', text: '#F5F0E0', icon: '🕌' },
  'maharaja-scroll':            { background: 'linear-gradient(160deg,#1a0808,#3d1010,#5c1818)',   accent: '#F0D080', text: '#FBF6EE', icon: '📜' },
  'velvet-night-wedding':       { background: 'linear-gradient(160deg,#050505,#0a0a14,#0f1a0f)',   accent: '#C9963A', text: '#F0EBE0', icon: '🌙' },
  'elephant-procession':        { background: 'linear-gradient(135deg,#1a0a00,#3d1a00,#5c2800)',   accent: '#D4AF37', text: '#FFF8E7', icon: '🐘' },
  'pastel-floral-romance':      { background: 'linear-gradient(135deg,#fce4ec,#f8bbd9,#f3e5f5)',   accent: '#C06080', text: '#3A1525', icon: '🌸' },
  'marigold-haldi-theme':       { background: 'linear-gradient(135deg,#ff6f00,#ffab00,#ffd54f)',   accent: '#FF3D00', text: '#3E2000', icon: '🌼' },
  'jasmine-garden-wedding':     { background: 'linear-gradient(135deg,#fafaf5,#f5f0e8,#ede8d5)',   accent: '#8A7A60', text: '#2A2018', icon: '💐' },
  'sunset-love-story':          { background: 'linear-gradient(135deg,#1a0a05,#3d1a10,#6b2a18)',   accent: '#E87040', text: '#FFF0E0', icon: '🌅' },
  'minimal-floral-luxury':      { background: 'linear-gradient(160deg,#FEFCF7,#F5F0E5)',           accent: '#7A6A50', text: '#1A1410', icon: '🌿' },
  'mehndi-party-vibes':         { background: 'linear-gradient(135deg,#b71c1c,#e91e63,#ff6f00)',   accent: '#FFD700', text: '#FFF3E0', icon: '🎉' },
  'sangeet-night-neon':         { background: 'linear-gradient(135deg,#050510,#0a0a20,#0f0f30)',   accent: '#00E5FF', text: '#FFFFFF', icon: '💃' },
  'bollywood-style-invite':     { background: 'linear-gradient(135deg,#0A0005,#1a000d,#2a000f)',   accent: '#FFD700', text: '#FFF8E1', icon: '🎬' },
  'color-splash-celebration':   { background: 'linear-gradient(135deg,#e91e63,#ff5722,#2196f3)',   accent: '#FFEB3B', text: '#FFFFFF', icon: '🎨' },
  'minimal-ganesha-theme':      { background: 'linear-gradient(160deg,#FEFCF7,#F5EED8)',           accent: '#C9963A', text: '#1A1410', icon: '🕉️'  },
  'islamic-nikah-elegant':      { background: 'linear-gradient(135deg,#0A1A0A,#0f2d0f,#1b5e20)',   accent: '#D4AF37', text: '#F5F5E8', icon: '☪️'  },
  'white-gold-minimal':         { background: 'linear-gradient(160deg,#FFFFFF,#FDF8F0)',            accent: '#C9963A', text: '#1A1410', icon: '✨' },
  'video-background-love-story':{ background: 'linear-gradient(160deg,#000000,#0a0a0a,#141414)',   accent: '#C9963A', text: '#FFFFFF', icon: '🎥' },
  'scroll-timeline-experience': { background: 'linear-gradient(135deg,#0A0510,#12082a,#1a0a40)',   accent: '#C9963A', text: '#F0ECF8', icon: '📖' },
  'dark-mode-cinematic-wedding':{ background: 'linear-gradient(160deg,#030303,#080808,#0d0d0d)',   accent: '#C9963A', text: '#E8E0D0', icon: '🌑' },
  'default':                    { background: 'linear-gradient(135deg,#1A1410,#2D2420)',            accent: '#C9963A', text: '#FBF6EE', icon: '✦'  },
};

export const CATEGORIES = [
  { value: 'all',      label: 'All Templates' },
  { value: 'royal',    label: 'Royal'         },
  { value: 'floral',   label: 'Floral'        },
  { value: 'festive',  label: 'Festive'       },
  { value: 'minimal',  label: 'Minimal'       },
  { value: 'cinematic',label: 'Cinematic'     },
];

export const SECTION_TYPES = ['hero','story','events','gallery','countdown','venue','rsvp'];

export const DIETARY_OPTIONS = [
  { value: 'vegetarian',    label: 'Vegetarian'     },
  { value: 'vegan',         label: 'Vegan'           },
  { value: 'non-vegetarian',label: 'Non-Vegetarian'  },
  { value: 'jain',          label: 'Jain'            },
  { value: 'no-preference', label: 'No Preference'   },
];

export const RSVP_STATUSES = {
  yes:   { label: 'Joyfully Accept',    color: '#2e7d32', bg: '#e8f5e9' },
  no:    { label: 'Regretfully Decline',color: '#c62828', bg: '#ffebee' },
  maybe: { label: 'Maybe',              color: '#e65100', bg: '#fff3e0' },
};

export const API_URL = import.meta.env.VITE_API_URL || '/api';
