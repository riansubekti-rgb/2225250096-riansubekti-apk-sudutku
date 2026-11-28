/// <reference types="vitest" />
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

/**
 * Menjalankan api/tutor.ts di laptop (npm run dev / preview, termasuk dari HP lewat Wi-Fi),
 * agar Busu AI bisa dicoba sebelum deploy ke Vercel. API key dibaca dari .env.local
 * (di-.gitignore, tidak pernah masuk ke kode peramban). Di Vercel, api/tutor.ts dijalankan Vercel sendiri.
 */
function localTutor(): Plugin {
  const middleware: Connect.NextHandleFunction = (req: IncomingMessage, res: ServerResponse, next) => {
    if (!req.url?.startsWith('/api/tutor') || process.env.SUDUTKU_LOCAL_AI === 'off') return next();
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => chunks.push(c));
    req.on('end', () => {
      void (async () => {
        try {
          const { default: handler } = await import('./api/tutor');
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
          const request = new Request(`http://${req.headers.host ?? 'localhost'}${req.url}`, {
            method: req.method,
            headers,
            body: req.method === 'POST' ? Buffer.concat(chunks).toString('utf8') : undefined,
          });
          const out = await handler(request);
          res.statusCode = out.status;
          out.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(await out.text());
        } catch {
          res.statusCode = 500;
          res.end('{"error":"local"}');
        }
      })();
    });
  };
  return {
    name: 'sudutku-local-tutor',
    config(_, { mode }) {
      // Hanya variabel OPENROUTER_* yang dimuat, dan hanya ke proses server (bukan ke bundel peramban).
      const env = loadEnv(mode, process.cwd(), 'OPENROUTER_');
      for (const [k, v] of Object.entries(env)) process.env[k] ??= v;
    },
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  };
}

export default defineConfig({
  plugins: [
    localTutor(),
    react(),
    VitePWA({
      // D4: PWA adalah satu-satunya kanal distribusi.
      registerType: 'prompt',
      includeAssets: ['icons/*.svg', 'icons/*.png'],
      manifest: {
        name: 'SudutKu — Belajar Hubungan Antar Sudut',
        short_name: 'SudutKu',
        description: 'Belajar sudut berpelurus, berpenyiku, dan bertolak belakang.',
        lang: 'id',
        start_url: '/?source=pwa',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        theme_color: '#3B3F99',
        background_color: '#FAFAF7',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: '/icons/icon-maskable.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache semuanya, termasuk chunk Three.js & font, agar 100% offline (agents.md §3.8).
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: '/index.html',
        // /api/* adalah server (tutor AI), jangan dilayani dari cache.
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: { three: ['three'] },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    alias: { 'virtual:pwa-register': '/src/test/pwaRegisterMock.ts' },
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
