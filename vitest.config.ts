import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}', 'server/**/*.test.mjs'],
    environment: 'node',
    testTimeout: 15_000,
    hookTimeout: 15_000,
  },
});
