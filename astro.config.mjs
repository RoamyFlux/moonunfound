import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://moonunfound.vercel.app',
  server: { host: '127.0.0.1', port: 4322 },
  // Three ships native ESM. Keep the lazy map independent of Vite’s optimizer cache.
  vite: { optimizeDeps: { exclude: ['three'] } },
  output: 'static'
});
