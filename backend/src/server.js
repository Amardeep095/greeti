require('dotenv').config();
const express   = require('express');
const helmet    = require('helmet');
const cors      = require('cors');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB        = require('./config/db');
const errorHandler     = require('./middleware/errorHandler');
const authRoutes       = require('./routes/auth');
const templateRoutes   = require('./routes/templates');
const invitationRoutes = require('./routes/invitations');
const rsvpRoutes       = require('./routes/rsvp');
const adminRoutes      = require('./routes/admin');
const uploadRoutes     = require('./routes/upload');

// ── Connect DB ────────────────────────────────────────────────
connectDB();

const app = express();

// ── Trust Render/Vercel reverse proxy ─────────────────────────
// MUST be first — fixes IP detection for rate limiting
app.set('trust proxy', 1);

// ── Security headers ──────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false,
}));

// ── CORS ──────────────────────────────────────────────────────
// Parse comma-separated FRONTEND_URL env var into an array
const getAllowedOrigins = () => {
  const envOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map(u => u.trim().replace(/\/$/, ''))   // trim + remove trailing slash
    .filter(Boolean);

  return [
    ...envOrigins,
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:4173',
  ];
};

const corsOptions = {
  origin: (origin, callback) => {
    const allowed = getAllowedOrigins();
    // No origin = Postman / mobile / server-to-server — always allow
    if (!origin) return callback(null, true);
    if (allowed.includes(origin)) return callback(null, true);
    // Blocked — return proper error message (not an Error object which breaks things)
    callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count'],
  optionsSuccessStatus: 204,
  maxAge: 86400,
};

// Handle ALL preflight requests before any other middleware
app.options('*', cors(corsOptions));
app.use(cors(corsOptions));

// ── Body parsing ──────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Request logging ───────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ── Rate limiting ─────────────────────────────────────────────
// NOTE: trustProxy is set on `app` above — not inside rateLimit()
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
  skip: (req) => req.path === '/health', // never limit health checks
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many auth attempts, please wait 15 minutes.' },
});

app.use('/api/', apiLimiter);
app.use('/api/auth/login',    authLimiter);
app.use('/api/auth/register', authLimiter);

// ── Health check ──────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    success: true,
    status:  'ok',
    env:     process.env.NODE_ENV || 'development',
    ts:      new Date().toISOString(),
    allowedOrigins: getAllowedOrigins(),
  });
});

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/templates',   templateRoutes);
app.use('/api/invitations', invitationRoutes);
app.use('/api/rsvp',        rsvpRoutes);
app.use('/api/admin',       adminRoutes);
app.use('/api/upload',      uploadRoutes);

// ── 404 ───────────────────────────────────────────────────────
app.use('*', (req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
);

// ── Global error handler ──────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`\n🚀  Vivah API`);
  console.log(`    Port : ${PORT}`);
  console.log(`    Env  : ${process.env.NODE_ENV || 'development'}`);
  console.log(`    CORS : ${getAllowedOrigins().join(', ')}\n`);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM — shutting down gracefully');
  server.close(() => process.exit(0));
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  server.close(() => process.exit(1));
});

module.exports = app;
