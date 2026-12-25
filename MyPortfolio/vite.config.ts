import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';
import { cvPdf } from './cvPdf';
import { ALL_PAGES } from './src/utils/pages';

// GitHub Pages only finds real files, and answers 404 for any other address. So every page gets a
// copy of index.html (/cv is cv.html), and the router draws the right one. 404.html is for the rest.
const pageFiles = (): Plugin => ({
  name: 'page-files',
  closeBundle() {
    const dist = path.resolve(__dirname, 'dist');
    if (!fs.existsSync(`${dist}/index.html`)) return;
    for (const page of ['/404', ...ALL_PAGES.map((p) => p.path).filter((p) => p !== '/')]) {
      fs.mkdirSync(path.dirname(dist + page), { recursive: true });
      fs.copyFileSync(`${dist}/index.html`, `${dist}${page}.html`);
    }
  },
});

// https://vite.dev/config/
export default defineConfig({
  // Served from the custom domain root (leo-j-lai.dev).
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    tsconfigPaths({
      projects: ['tsconfig.app.json'] // ensure it points to the right TS config
    }),
    pageFiles(),
    cvPdf(),
  ],
  resolve: {
    alias: {
      '@components': path.resolve(__dirname, 'src/components'),
      '@utils': path.resolve(__dirname, 'src/utils'),
      '@css': path.resolve(__dirname, 'src/app/css')
    }
  },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    // PennyPinch API: /api goes to the local backend, so the page and the API share an
    // origin in development (no CORS). Point PENNYPINCH_API at :8000 to try the
    // Access-protected container, which answers 403 and shows the logged-out preview.
    proxy: {
      '/api': { target: process.env.PENNYPINCH_API ?? 'http://localhost:8001', changeOrigin: true },
    },
    watch: {
      // Containers/remote filesystems can miss native fs events.
      // Polling keeps HMR (hot module replacement) reliable when forwarding ports.
      usePolling: true,
      interval: 120
    }
  },
  build: {
    sourcemap: true
  }
});
