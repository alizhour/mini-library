# Aspire – Mini Library Dashboard

A small full-stack library app: **Next.js** frontend and **NestJS** backend with JWT auth and role-based access (admin / user). Books data is stored in a JSON file; replace with a real database when needed.

## What’s included

- **Frontend** (root): Next.js 16, MUI, Redux, auth (login, refresh), library dashboard with stats, book list (search, filter, sort, pagination), add/edit/delete books, check-out and check-in with borrower name and phone.
- **Backend** (`/backend`): NestJS API on port 3001 – auth (login, refresh), books CRUD and check-out/check-in, JWT guard and admin-only write operations.
- **Roles**: **admin** – full access; **user** – view and search only.

## Prerequisites

- **Node.js** 18+ (or 20+)
- **Yarn** (or npm)

## Quick start

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/aspire.git
cd aspire
yarn install
cd backend && yarn install && cd ..
```

### 2. Run the backend

From the project root:

```bash
cd backend
yarn start:dev
```

API runs at **http://localhost:3001**. Books are stored in `backend/src/dummy-data/books.json`.

### 3. Run the frontend

In a new terminal, from the project root:

```bash
yarn dev
```

App runs at **http://localhost:3000**. Use the login page to sign in.

### 4. Test users

| Email             | Password   | Role  |
|-------------------|------------|-------|
| admin@aspire.com  | password123 | admin |
| user@aspire.com    | password123 | user  |

(Change these and use a real auth store in production.)

## Environment variables

**Frontend** (optional; defaults work for local dev):

| Variable              | Description                    | Default              |
|-----------------------|--------------------------------|----------------------|
| `NEXT_PUBLIC_API_URL`  | Backend API base URL           | `http://localhost:3001` |

**Backend** (optional):

| Variable   | Description           | Default (dev)        |
|------------|-----------------------|----------------------|
| `PORT`     | Server port           | `3001`               |
| `JWT_SECRET` | Secret for JWT signing | (dev fallback in code) |

For production, set `JWT_SECRET` and use strong passwords / a real user store.

## Project structure

```
aspire/
├── src/                 # Next.js app (pages, components, store, api)
├── backend/
│   ├── src/
│   │   ├── auth/        # Login, refresh, JWT guard, roles
│   │   ├── books/       # Books CRUD, check-out/check-in
│   │   └── dummy-data/  # users (auth), books.json (persisted books)
│   └── package.json
├── package.json
├── .gitignore
└── README.md
```

## Scripts

**Root (frontend):**

- `yarn dev` – start Next.js dev server
- `yarn build` – production build
- `yarn start` – run production server
- `yarn lint` – run ESLint

**Backend:**

- `yarn start:dev` – NestJS with watch mode
- `yarn build` – compile to `dist/`
- `yarn start` – run compiled app
- `yarn lint` – run ESLint

## Production deployment (Contabo + Nginx + Certbot)

- **Frontend:** https://library.zhour.online (Next.js on port 5000)
- **Backend:** https://library-api.zhour.online (NestJS on port 5001)

### First-time server setup

1. Point DNS for `library.zhour.online` and `library-api.zhour.online` to your server IP (A records).
2. SSH into the server and run (replace `YOUR_USER` with your SSH user):

```bash
sudo DEPLOY_USER=YOUR_USER bash deploy/setup-server.sh
```

This installs Nginx, Certbot, Node 20, Yarn, PM2, clones the repo, configures Nginx, requests SSL certificates, and runs the first deploy. If Certbot fails (e.g. DNS not ready), run later:

```bash
sudo certbot --nginx -d library.zhour.online -d library-api.zhour.online
```

3. Set a strong `JWT_SECRET` on the server (optional; setup creates one in `.env`):

```bash
echo "JWT_SECRET=your-random-secret" >> /var/www/mini-library/.env
```

### Deploy updates (after first setup)

**From your Mac (recommended – same as Wellness Mend “remote” deploy):**

```bash
./deploy.sh preprod remote
```

This syncs the repo to the server (rsync) and runs install + build + PM2 there. Uses SSH host `contabo-new` by default (set in `~/.ssh/config`). Override with:

```bash
SERVER_HOST=your-server DEPLOY_PATH=/var/www/mini-library ./deploy.sh preprod remote
```

Other commands:

```bash
./deploy.sh preprod status        # PM2 status on server
./deploy.sh preprod logs          # stream logs
./deploy.sh preprod logs library-backend
./deploy.sh preprod nginx         # sync and reload nginx config
./deploy.sh preprod help          # help
```

**On the server (e.g. after git pull):**

```bash
cd /var/www/mini-library
./deploy/deploy.sh
```

### Files added for production

| File | Purpose |
|------|--------|
| `deploy/nginx-library.conf` | Nginx server blocks for frontend (5000) and API (5001) |
| `deploy/ecosystem.config.cjs` | PM2 config for frontend and backend processes |
| `deploy/deploy.sh` | Pull, install, build, restart PM2 (run on server) |
| `deploy/setup-server.sh` | One-time: install Nginx, Certbot, Node, clone repo, SSL, first deploy |
| `.env.production.example` | Example: `NEXT_PUBLIC_API_URL` for production build |

---

## Pushing to GitHub

1. Create a new repo on GitHub (no need to add a README or .gitignore there).
2. From your local project:

```bash
git init
git add .
git commit -m "Initial commit: Aspire library dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/aspire.git
git push -u origin main
```

If you use SSH:

```bash
git remote add origin git@github.com:YOUR_USERNAME/aspire.git
git push -u origin main
```

## License

Private / unlicensed. Adjust as needed for your use.
