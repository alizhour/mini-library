#!/usr/bin/env bash
# First-time server setup for Contabo (Ubuntu/Debian). Run as root or with sudo.
# Usage: sudo bash deploy/setup-server.sh
# Then: point DNS for library.zhour.online and library-api.zhour.online to this server's IP.

set -e

echo "==> Updating system..."
apt-get update -y && apt-get upgrade -y

echo "==> Installing Nginx..."
apt-get install -y nginx

echo "==> Installing Certbot (Let's Encrypt)..."
apt-get install -y certbot python3-certbot-nginx

echo "==> Installing Node.js 20.x..."
if ! command -v node &>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
echo "Node: $(node -v)  npm: $(npm -v)"

echo "==> Installing Yarn and PM2 globally..."
npm install -g yarn pm2

echo "==> Enabling Nginx..."
systemctl enable nginx

# Clone repo (replace with your repo URL and desired path)
DEPLOY_USER="${DEPLOY_USER:-$SUDO_USER}"
DEPLOY_DIR="${DEPLOY_DIR:-/var/www/mini-library}"
REPO_URL="${REPO_URL:-https://github.com/alizhour/mini-library.git}"

if [ -z "$DEPLOY_USER" ]; then
  echo "Set DEPLOY_USER (e.g. your SSH user) or run as: sudo -u YOUR_USER bash deploy/setup-server.sh"
  exit 1
fi

echo "==> Cloning repo to $DEPLOY_DIR (as $DEPLOY_USER)..."
mkdir -p "$(dirname "$DEPLOY_DIR")"
if [ ! -d "$DEPLOY_DIR/.git" ]; then
  sudo -u "$DEPLOY_USER" git clone "$REPO_URL" "$DEPLOY_DIR"
else
  echo "Repo already exists at $DEPLOY_DIR"
fi

echo "==> Installing Nginx config..."
cp "$DEPLOY_DIR/deploy/nginx-library.conf" /etc/nginx/sites-available/library
ln -sf /etc/nginx/sites-available/library /etc/nginx/sites-enabled/
# Remove default site if present
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo "==> Requesting SSL certificates (you will be prompted for email)..."
certbot --nginx -d library.zhour.online -d library-api.zhour.online --non-interactive --agree-tos --register-unsafely-without-email || true
# If above failed (e.g. DNS not ready), run later: sudo certbot --nginx -d library.zhour.online -d library-api.zhour.online

echo "==> Setting JWT_SECRET (create /var/www/mini-library/.env with JWT_SECRET=your-secret for production)..."
if [ ! -f "$DEPLOY_DIR/.env" ]; then
  echo "JWT_SECRET=$(openssl rand -base64 32)" | sudo -u "$DEPLOY_USER" tee "$DEPLOY_DIR/.env"
fi

echo "==> First-time deploy (build + PM2 start)..."
cd "$DEPLOY_DIR"
sudo -u "$DEPLOY_USER" bash deploy/deploy.sh

echo "==> Setup complete."
echo "Frontend: https://library.zhour.online"
echo "Backend:  https://library-api.zhour.online"
echo "To deploy again: cd $DEPLOY_DIR && ./deploy/deploy.sh"
