import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// The 3D world (game/) is the home page: "/" goes to /world/, the recruiter page lives at /portfolio.
// In dev, game/ (its own Vite 8 app) runs inside this server, on the same port, so `npm run dev` is one process.
const gameDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'game');

function toWorld(req, res, next) {
  const [pathname, query = ''] = req.url.split('?');
  if (pathname !== '/' && pathname !== '/world') return next();
  res.writeHead(302, { Location: `/world/${query ? `?${query}` : ''}` });
  res.end();
}

const world = {
  name: 'world',
  async configureServer(server) {
    if (process.env.VITEST) return;
    server.middlewares.use(toWorld);
    const { createServer } = await import(pathToFileURL(path.join(gameDir, 'node_modules/vite/dist/node/index.js')).href);
    const game = await createServer({
      configFile: path.join(gameDir, 'vite.config.js'),
      root: path.join(gameDir, 'sources'),
      mode: 'development',
      server: { middlewareMode: true, hmr: { server: server.httpServer } },
    });
    server.middlewares.use((req, res, next) => (req.url.startsWith('/world/') ? game.middlewares(req, res, next) : next()));
    server.httpServer?.on('close', () => game.close());
  },
  configurePreviewServer(server) {
    server.middlewares.use(toWorld);
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), world],
  // Playwright specs live in tests/e2e and must not be picked up by Vitest.
  test: { include: ['tests/unit/**/*.test.js'] },
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        // Keep the animation library out of the critical bundle path so the
        // initial parse stays small on mobile connections.
        manualChunks: {
          motion: ['framer-motion'],
        },
      },
    },
  },
});
