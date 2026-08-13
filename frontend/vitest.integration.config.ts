import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@app/common': path.resolve(__dirname, '../common'),
    },
  },
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify('http://localhost:4099'),
  },
  test: {
    include: ['src/**/*.integration.test.ts'],
    environment: 'node',
    globals: true,
    globalSetup: ['./src/shared/tests/integration/globalSetup.ts'],
    setupFiles: ['./src/shared/tests/integration/setupTests.ts'],
    testTimeout: 20000,
  },
});
