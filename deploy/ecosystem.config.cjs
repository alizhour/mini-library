/**
 * PM2 ecosystem config for production on Contabo.
 * Frontend: port 5000, Backend: port 5001.
 * Run from repo root: pm2 start deploy/ecosystem.config.cjs
 * JWT_SECRET: set in .env on server or export before pm2 start.
 */
const path = require('path');
const root = path.resolve(__dirname, '..');
module.exports = {
  apps: [
    {
      name: 'library-frontend',
      cwd: root,
      script: 'node_modules/.bin/next',
      args: 'start -p 5000',
      env: {
        NODE_ENV: 'production',
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
    },
    {
      name: 'library-backend',
      cwd: path.join(root, 'backend'),
      script: 'node',
      args: 'dist/main.js',
      env: {
        NODE_ENV: 'production',
        PORT: 5001,
        JWT_SECRET: process.env.JWT_SECRET || 'change-me-in-production',
      },
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '300M',
    },
  ],
};
