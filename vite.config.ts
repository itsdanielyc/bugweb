import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative paths, so the site works from any folder on any static host.
  base: './',
  test: { environment: 'jsdom', include: ['src/**/*.test.ts'] },
});
