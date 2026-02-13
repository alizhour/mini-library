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
