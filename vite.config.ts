import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: {
    target: 'es2022',
    sourcemap: true,
    // Phaser is ~1.2 MB minified but lives in its own lazy chunk (loaded only
    // after "Enter the world"), so the initial page stays ~2 kB gzip.
    chunkSizeWarningLimit: 1300,
  },
  server: {
    port: 5173,
    open: false,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/app/**', 'src/domain/**'],
    },
  },
});
