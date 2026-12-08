import { loadTestEnv } from './test-env.js';

// Runs in every e2e test worker, before the test files are imported.
loadTestEnv();
