import { defineConfig, loadEnv, runnerImport, type Plugin } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';
import { cvDocx } from './cvDocx';
import { cvPdf } from './cvPdf';

const SITE = 'https://leo-j-lai.dev';

/** The parts of a page's info.ts that its link preview uses. */
type Page = { path: string; name: string; summary: string; sharedAs?: string };

/** index.html with a page's own address, title, summary and picture, for link previews (LinkedIn, WhatsApp).
 *  The picture is public/og/<last part of the path>.jpg if there is one, otherwise the home page's. */
const withPreview = (html: string, { path: page, name, summary, sharedAs = page }: Page) => {
  const picture = `/og/${path.basename(page)}.jpg`;
  const tags: Record<string, string | false | undefined> = {
    'og:url': SITE + sharedAs,
    '(?:og|twitter):title': `${name} · Leo Lai`,
    '(?:(?:og|twitter):)?description': summary,
    '(?:og|twitter):image': fs.existsSync(`${__dirname}/public${picture}`) && SITE + picture,
  };
  for (const [tag, value] of Object.entries(tags)) {
    if (value) html = html.replace(new RegExp(`((?:name|property)="${tag}" content=")[^"]*`, 'g'), (_, start) => start + value);
  }
  return html;
};

// GitHub Pages only finds real files, and answers 404 for any other address. So every page gets a
// copy of index.html (/cv is cv.html), and the router draws the right one. 404.html is for the rest.
const pageFiles = (): Plugin => ({
  name: 'page-files',
  async closeBundle() {
    const dist = path.resolve(__dirname, 'dist');
    if (!fs.existsSync(`${dist}/index.html`)) return;
    const html = fs.readFileSync(`${dist}/index.html`, 'utf8');
    fs.writeFileSync(`${dist}/404.html`, html);
    // The list gathers itself with import.meta.glob, which only Vite can run.
    const { module } = await runnerImport<{ ALL_PAGES: Page[]; PENNYPINCH: string }>(`${__dirname}/src/utils/pages.ts`);
    const { ALL_PAGES, PENNYPINCH } = module;
    // PennyPinch's old address too: the router forwards it to the new one.
    const old = ALL_PAGES.filter((p) => p.path === PENNYPINCH).map((p) => ({ ...p, path: '/pennypinch' }));
    for (const page of [...ALL_PAGES.filter((p) => p.path !== '/'), ...old]) {
      fs.mkdirSync(path.dirname(dist + page.path), { recursive: true });
      fs.writeFileSync(`${dist}${page.path}.html`, withPreview(html, page));
    }
  },
});

// Cloudflare Web Analytics: counts visits without cookies, and follows the router from page to page by itself. Only in the
// published site, and only once .env.production has its token.
const analytics = (token?: string): Plugin => ({
  name: 'analytics',
  apply: 'build',
  transformIndexHtml: (html) =>
    token
      ? html.replace('</body>', `  <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${token}"}'></script>\n  </body>`)
      : html,
});

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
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
    cvDocx(),
    analytics(loadEnv(mode, __dirname).VITE_ANALYTICS),
  ],
  resolve: {
    alias: {
      '@components': path.resolve(__dirname, 'src/components'),
      '@utils': path.resolve(__dirname, 'src/utils'),
      '@projects': path.resolve(__dirname, 'src/projects')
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
}));
