import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Vite configuration for the Euclid's Elements interactive web application.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@euclid/math-core': fileURLToPath(
        new URL('./packages/math-core/src/index.ts', import.meta.url),
      ),
    },
  },
});
