# Vivah — Premium Indian Animated Invitation Platform

A production-ready full-stack SaaS for creating cinematic, animated Indian wedding invitation websites.

**Stack:** React + Vite → Vercel | Express + MongoDB → Render

---

## Quick Start (3 commands)

```bash
bash setup.sh          # Install all dependencies + create .env files
# Edit backend/.env    # Add MongoDB URI, JWT secret, Cloudinary keys
cd backend && npm run seed   # Load all 20 templates
```

Then in two terminals:
```bash
cd backend  && npm run dev   # → http://localhost:5000
cd frontend && npm run dev   # → http://localhost:5173
```

---

## Project Structure

```
vivah/
├── setup.sh                        ← Run first: installs everything
├── backend/
│   ├── render.yaml                 ← Render deployment config (zero-config)
│   ├── .env.example                ← Copy to .env and fill values
│   ├── package.json                ← Exact pinned versions
│   ├── scripts/
│   │   └── seedTemplates.js        ← Loads 20 templates: npm run seed
│   └── src/
│       ├── server.js               ← Express entry point
│       ├── config/
│       │   ├── db.js               ← MongoDB connection
│       │   └── cloudinary.js       ← Cloudinary config
│       ├── models/
│       │   ├── User.js
│       │   ├── Template.js
│       │   ├── Invitation.js
│       │   └── RSVP.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── templateController.js
│       │   ├── invitationController.js
│       │   ├── rsvpController.js
│       │   └── adminController.js
│       ├── middleware/
│       │   ├── auth.js             ← protect, adminOnly, optionalAuth
│       │   ├── errorHandler.js     ← Global error handler
│       │   └── validate.js         ← express-validator helper
│       ├── routes/
│       │   ├── auth.js
│       │   ├── templates.js
│       │   ├── invitations.js
│       │   ├── rsvp.js
│       │   ├── admin.js
│       │   └── upload.js
│       └── utils/
│           └── index.js            ← asyncHandler, AppError, JWT helpers
└── frontend/
    ├── vercel.json                 ← SPA routing for Vercel
    ├── vite.config.js              ← Dev proxy + build config
    ├── tailwind.config.js
    ├── .env.example                ← Copy to .env.local
    └── src/
        ├── App.jsx                 ← Router + lazy loading + guards
        ├── main.jsx                ← React root + Toaster
        ├── animations/
        │   └── index.js            ← GSAP + Lenis + particles
        ├── components/common/
        │   ├── Navbar.jsx
        │   ├── AuthModal.jsx
        │   ├── PageLoader.jsx
        │   └── TemplateCard.jsx    ← default: TemplateCard, named: RSVPForm
        ├── hooks/
        │   └── index.js            ← useTemplates, useInvitations, useCountdown
        ├── pages/
        │   ├── Landing.jsx
        │   ├── Templates.jsx
        │   ├── Editor.jsx
        │   ├── Dashboard.jsx
        │   ├── InvitePage.jsx      ← /invite/:shareableId (public)
        │   ├── AdminPanel.jsx
        │   └── NotFound.jsx
        ├── services/
        │   └── api.js              ← Axios + all API methods
        ├── store/
        │   └── authStore.js        ← Zustand auth (persisted)
        └── utils/
            └── constants.js        ← Template themes, categories
```

---

## Deploy to Render (Backend)

1. Push code to GitHub
2. Go to render.com → New → Web Service → connect repo
3. Set **Root Directory** = `backend`
4. Build: `npm install` | Start: `npm start`
5. Add environment variables (see backend/.env.example)
6. Deploy → your API is at `https://vivah-api.onrender.com`
7. Test: open `https://vivah-api.onrender.com/health`

## Deploy to Vercel (Frontend)

1. Go to vercel.com → New Project → import same repo
2. Set **Root Directory** = `frontend`
3. Add environment variable: `VITE_API_URL=https://vivah-api.onrender.com/api`
4. Deploy → your app is at `https://vivah.vercel.app`
5. Go back to Render → update `FRONTEND_URL=https://vivah.vercel.app` → redeploy

---

## API Reference

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | — | Register |
| POST | /api/auth/login | — | Login → JWT |
| GET | /api/auth/me | ✅ | Current user |
| GET | /api/templates | — | All templates |
| GET | /api/templates/:id | — | Single template |
| GET | /api/invitations | ✅ | My invitations |
| POST | /api/invitations | ✅ | Create |
| PUT | /api/invitations/:id | ✅ | Update |
| PATCH | /api/invitations/:id/status | ✅ | Publish/draft |
| DELETE | /api/invitations/:id | ✅ | Delete |
| GET | /api/invitations/public/:shareId | — | Public view |
| POST | /api/rsvp/:shareId | — | Submit RSVP |
| GET | /api/rsvp/:id | ✅ | Get RSVPs (owner) |
| POST | /api/upload/image | ✅ | Upload to Cloudinary |
| GET | /api/admin/stats | Admin | Platform stats |
| GET | /api/admin/users | Admin | All users |
| PATCH | /api/admin/users/:id/role | Admin | Change role |

---

## Make Yourself Admin

After registering, run in your terminal:

```bash
cd backend
node -e "
require('dotenv').config();
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  await mongoose.connection.db.collection('users')
    .updateOne({ email: 'YOUR@EMAIL.COM' }, { \$set: { role: 'admin' } });
  console.log('Done!');
  process.exit(0);
});
"
```

---

## Common Issues

**CORS error after deploy**
→ Make sure `FRONTEND_URL` on Render exactly matches your Vercel URL — no trailing slash, `https://` not `http://`

**Render sleeps after 15 min (free tier)**
→ First request takes ~30s. Upgrade to Starter plan ($7/mo) to keep it awake.

**Templates not showing**
→ Run seed script with production URI: `MONGODB_URI=your-uri npm run seed`

**Invalid token after redeployment**
→ Do not change `JWT_SECRET` once users have registered — all their tokens will break.

**Cloudinary upload failing**
→ Check all 3 Cloudinary vars on Render. They are case-sensitive.
