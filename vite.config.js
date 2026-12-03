import { defineConfig } from 'vite';
import { normalizeSiteUrl, siteMetadata } from './config/site.js';
import { entries, studioPages } from './config/pages.js';

export default defineConfig({
  plugins: [studioPages(), siteMetadata(normalizeSiteUrl(process.env.SITE_URL || undefined))],
  base: './',
  appType: 'mpa',
  server: { port: 5173, open: false },
  build: { outDir: 'dist', sourcemap: false, rollupOptions: { input: entries } }
});
