import { execSync } from 'node:child_process';
import { loadTestEnv } from './test-env.js';

/** Runs once before all e2e tests: applies the migrations to the test database. */
export default function setup(): void {
  loadTestEnv();
  execSync('pnpm exec prisma migrate deploy', { stdio: 'inherit', env: process.env });
}
