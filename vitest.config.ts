import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

import { portedSuites } from './test/suites';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup-test.ts'],
    include: [...portedSuites, 'test/suite-inventory.spec.ts']
  }
});
