#!/usr/bin/env bash
# Deploy script: run this on the server (Contabo) from the project root.
# Usage: ./deploy/deploy.sh
# Requires: git, node, yarn, pm2. Assumes repo is cloned and first-time setup (nginx, certbot) is done.

set -e
cd "$(dirname "$0")/.."
echo "==> Deploying from $(pwd)"

# Require Node >= 20 (Next.js 16 needs it)
NODE_VER=$(node -v 2>/dev/null | sed 's/^v//' | cut -d. -f1)
if [ -z "$NODE_VER" ] || [ "$NODE_VER" -lt 20 ]; then
  echo "==> ERROR: Next.js 16 requires Node >= 20. Current: $(node -v 2>/dev/null || echo 'none')"
  echo "    Install Node 20 on the server:"
  echo "    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -"
  echo "    sudo apt-get install -y nodejs"
  exit 1
fi

# 1. Pull latest (skip when code was synced via rsync, e.g. FROM_REMOTE=1)
if [ -z "${FROM_REMOTE}" ]; then
  echo "==> Pulling latest from git..."
  git pull origin main
fi

# 2. Install dependencies
echo "==> Installing frontend dependencies..."
yarn install --frozen-lockfile
echo "==> Installing backend dependencies..."
cd backend && yarn install --frozen-lockfile && cd ..

# 3. Build frontend (with production API URL)
echo "==> Building frontend..."
export NEXT_PUBLIC_API_URL=https://library-api.zhour.online
yarn build

# 4. Build backend
echo "==> Building backend..."
cd backend && yarn build && cd ..

# 5. Restart PM2 (load JWT_SECRET from .env if present)
if [ -f .env ]; then set -a; source .env; set +a; fi
echo "==> Restarting PM2 apps..."
if pm2 describe library-frontend >/dev/null 2>&1; then
  pm2 reload deploy/ecosystem.config.cjs
else
  pm2 start deploy/ecosystem.config.cjs
fi
pm2 save
echo "==> Deploy done. Frontend: https://library.zhour.online  Backend: https://library-api.zhour.online"
