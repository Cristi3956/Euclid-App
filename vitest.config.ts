import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

/**
 * Vitest configuration for the application's non-UI logic (data and domain tiers).
 * The standalone `@euclid/math-core` package runs with its own Vitest configuration.
 */
export default defineConfig({
  resolve: {
    alias: {
      '@euclid/math-core': fileURLToPath(
        new URL('./packages/math-core/src/index.ts', import.meta.url),
      ),
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      reportsDirectory: './docs/coverage/app',
      reporter: ['text', 'html', 'json-summary'],
      include: ['src/data/**/*.ts', 'src/domain/**/*.ts'],
      exclude: ['src/**/index.ts', 'src/data/types.ts', 'src/data/proof-types.ts', 'src/domain/proof-engine/types.ts'],
      thresholds: {
        lines: 99,
        functions: 99,
        branches: 99,
        statements: 99,
      },
    },
  },
});
