import { defineConfig } from 'vitest/config';

// End-to-end tests: test/**/*.e2e-spec.ts, run against the test database (DATABASE_URL_TEST).
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    globalSetup: ['./test/global-setup.ts'],
    setupFiles: ['reflect-metadata', './test/setup-env.ts'],
    // e2e tests share one database: run files one after the other.
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
