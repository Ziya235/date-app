import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

// Static hosts return 404 for /admin unless a file exists there.
// Copy index.html to admin/index.html so the admin page opens directly.
const SPA_ROUTES = ['admin'];
const spaRoutes = () => ({
  name: 'spa-routes',
  apply: 'build',
  closeBundle() {
    const dist = path.resolve(__dirname, 'dist');
    for (const route of SPA_ROUTES) {
      fs.mkdirSync(path.join(dist, route), { recursive: true });
      fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, route, 'index.html'));
    }
  },
});

export default defineConfig({
  plugins: [react(), spaRoutes()],
  server: {
    port: 5173,
    host: true,
    proxy: { '/api': 'http://localhost:3001' },
  },
});
