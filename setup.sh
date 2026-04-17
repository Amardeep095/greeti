#!/bin/bash
# ═══════════════════════════════════════════════════════════════
#  Vivah Platform — Local Setup Script
#  Run: bash setup.sh
# ═══════════════════════════════════════════════════════════════

set -e  # Exit on any error
GREEN='\033[0;32m' YELLOW='\033[1;33m' RED='\033[0;31m' NC='\033[0m'
log()  { echo -e "${GREEN}✅ $1${NC}"; }
warn() { echo -e "${YELLOW}⚠️  $1${NC}"; }
err()  { echo -e "${RED}❌ $1${NC}"; exit 1; }

echo ""
echo "🚀  Vivah Platform Setup"
echo "════════════════════════"
echo ""

# Check Node.js
node_ver=$(node -v 2>/dev/null | cut -d'v' -f2 | cut -d'.' -f1)
if [ -z "$node_ver" ] || [ "$node_ver" -lt 18 ]; then
  err "Node.js 18+ is required. Download from https://nodejs.org"
fi
log "Node.js $(node -v)"

# Install backend
echo ""
echo "📦 Installing backend dependencies..."
cd backend && npm install
log "Backend dependencies installed"

# Create backend .env if missing
if [ ! -f ".env" ]; then
  cp .env.example .env
  warn "Created backend/.env — EDIT IT before running!"
  warn "Add your MongoDB URI, JWT secret, and Cloudinary keys."
else
  log "backend/.env exists"
fi

# Install frontend
echo ""
echo "📦 Installing frontend dependencies..."
cd ../frontend && npm install
log "Frontend dependencies installed"

# Create frontend .env.local if missing
if [ ! -f ".env.local" ]; then
  cp .env.example .env.local
  log "Created frontend/.env.local"
fi

echo ""
echo "════════════════════════════════════════════"
echo -e "${GREEN}✅  Setup complete!${NC}"
echo ""
echo "NEXT STEPS:"
echo "  1. Edit backend/.env with your MongoDB URI, JWT secret, Cloudinary keys"
echo "  2. Seed the database:  cd backend && npm run seed"
echo "  3. Start backend:      cd backend && npm run dev"
echo "  4. Start frontend:     cd frontend && npm run dev"
echo ""
echo "  App will be at:  http://localhost:5173"
echo "  API health:      http://localhost:5000/health"
echo "════════════════════════════════════════════"
echo ""
