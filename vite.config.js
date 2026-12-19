import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import blog from './scripts/vite-plugin-blog.mjs';

// Production site: https://wpart.co.in/
// GitHub Pages build (`vite build --mode pages`): https://hemantmule1111.github.io/wp-react-site/
export default defineConfig(({ mode }) => ({
  base:
    mode === 'pages' ? '/wp-react-site/' : '/',
  plugins: [blog(), react()],
  // Don't watch upload bundles: writing the zip locks it and crashes the dev server (EBUSY)
  server: { watch: { ignored: ['**/*.zip', '**/dist/**'] } },
}));
