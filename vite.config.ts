import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative URLs, because GitHub Pages serves the app from a sub-path.
  base: './',
  build: { outDir: 'build' },
  plugins: [react()],
  test: { environment: 'jsdom' },
});
