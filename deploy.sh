#!/usr/bin/env bash
# ==============================================================================
# Mini Library – Deployment Script (run from your Mac)
# ==============================================================================
# Usage: ./deploy.sh [preprod|prod] [command]
# Example: ./deploy.sh preprod remote   # Sync code to server and build/run there
# ==============================================================================

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

ENVIRONMENT=${1:-preprod}
COMMAND=${2:-remote}
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

case $ENVIRONMENT in
    preprod)
        SERVER_HOST="${SERVER_HOST:-contabo-new}"
        SERVER_USER="${SERVER_USER:-}"
        DEPLOY_PATH="${DEPLOY_PATH:-/var/www/mini-library}"
        ;;
    prod)
        SERVER_HOST="${SERVER_HOST:-YOUR_PROD_SERVER_IP}"
        SERVER_USER="${SERVER_USER:-root}"
        DEPLOY_PATH="${DEPLOY_PATH:-/var/www/mini-library}"
        ;;
    *)
        echo -e "${RED}Error: Unknown environment '$ENVIRONMENT'${NC}"
        echo "Usage: ./deploy.sh [preprod|prod] [remote|status|logs|nginx|help]"
        exit 1
        ;;
esac

log_info()    { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
log_warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }
log_error()   { echo -e "${RED}[ERROR]${NC} $1"; }
log_step()    {
  echo -e "\n${CYAN}========================================${NC}"
  echo -e "${CYAN}$1${NC}"
  echo -e "${CYAN}========================================${NC}"
}

get_ssh_target() {
  if [ -n "$SERVER_USER" ]; then
    echo "$SERVER_USER@$SERVER_HOST"
  else
    echo "$SERVER_HOST"
  fi
}

# Check SSH connectivity
check_ssh() {
  log_info "Testing SSH connection to $SERVER_HOST..."
  local target
  target=$(get_ssh_target)
  if ! ssh -o ConnectTimeout=10 "$target" "echo 'SSH OK'" >/dev/null 2>&1; then
    log_error "Cannot connect to server via SSH"
    log_info "Configure ~/.ssh/config with Host contabo-new (or set SERVER_HOST / SERVER_USER)"
    exit 1
  fi
  log_success "SSH OK"
}

# Remote deploy: rsync code to server, then on server run deploy (install + build + pm2)
remote_deploy() {
  log_step "Remote deploy – sync code and run on server"
  check_ssh
  local target
  target=$(get_ssh_target)

  log_info "Syncing source to $target:$DEPLOY_PATH (excluding node_modules, .next, .git)..."
  rsync -avz --delete \
    --exclude 'node_modules' \
    --exclude '.git' \
    --exclude '.next' \
    --exclude 'backend/node_modules' \
    --exclude 'backend/dist' \
    --exclude '.env' \
    --exclude '*.log' \
    "$SCRIPT_DIR/" "$target:$DEPLOY_PATH/"

  log_info "Running deploy on server (install, build, PM2 reload)..."
  ssh "$target" "cd $DEPLOY_PATH && FROM_REMOTE=1 ./deploy/deploy.sh"

  log_success "Deploy complete."
  echo -e "Frontend: ${GREEN}https://library.zhour.online${NC}"
  echo -e "Backend:  ${GREEN}https://library-api.zhour.online${NC}"
}

# Show status on server
show_status() {
  log_step "Deployment status"
  local target
  target=$(get_ssh_target)
  echo -e "${GREEN}Environment:${NC} $ENVIRONMENT"
  echo -e "${GREEN}Server:${NC} $target"
  echo -e "${GREEN}Path:${NC} $DEPLOY_PATH"
  echo ""
  ssh "$target" "cd $DEPLOY_PATH && (pm2 list 2>/dev/null || echo 'PM2 not running')"
  echo ""
  log_success "Frontend: https://library.zhour.online  Backend: https://library-api.zhour.online"
}

# Stream logs from server
view_logs() {
  local target
  target=$(get_ssh_target)
  local service="${3:-}"
  if [ -z "$service" ]; then
    ssh "$target" "cd $DEPLOY_PATH && pm2 logs --lines 50"
  else
    ssh "$target" "cd $DEPLOY_PATH && pm2 logs $service --lines 50"
  fi
}

# Sync nginx config and install on server
install_nginx() {
  log_step "Syncing and installing Nginx config"
  local target
  target=$(get_ssh_target)
  check_ssh
  ssh "$target" "mkdir -p $DEPLOY_PATH"
  rsync -avz "$SCRIPT_DIR/deploy/nginx-library.conf" "$target:$DEPLOY_PATH/deploy/"
  ssh "$target" "sudo cp $DEPLOY_PATH/deploy/nginx-library.conf /etc/nginx/sites-available/library && \
    sudo ln -sf /etc/nginx/sites-available/library /etc/nginx/sites-enabled/ && \
    sudo nginx -t && sudo systemctl reload nginx"
  log_success "Nginx config installed and reloaded."
}

show_help() {
  echo -e "${CYAN}Mini Library – Deploy from Mac to Contabo${NC}"
  echo ""
  echo "Usage: ./deploy.sh [environment] [command]"
  echo ""
  echo "Environments:"
  echo "  preprod   Server via SSH (default: contabo-new, path: /var/www/mini-library)"
  echo "  prod      Production server (set SERVER_HOST / DEPLOY_PATH)"
  echo ""
  echo "Commands:"
  echo "  remote    (default) Sync code to server and run install + build + PM2"
  echo "  status    Show PM2 status on server"
  echo "  logs [service]  Stream PM2 logs (library-frontend | library-backend)"
  echo "  nginx     Sync nginx config and reload nginx on server"
  echo "  help      This help"
  echo ""
  echo "Examples:"
  echo "  ./deploy.sh preprod              # same as: preprod remote"
  echo "  ./deploy.sh preprod remote"
  echo "  ./deploy.sh preprod status"
  echo "  ./deploy.sh preprod logs library-backend"
  echo ""
  echo "Override: SERVER_HOST=my-server DEPLOY_PATH=/opt/lib ./deploy.sh preprod remote"
}

case $COMMAND in
    remote)
        remote_deploy
        ;;
    status)
        check_ssh
        show_status
        ;;
    logs)
        check_ssh
        view_logs "$@"
        ;;
    nginx)
        install_nginx
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        log_error "Unknown command: $COMMAND"
        show_help
        exit 1
        ;;
esac
