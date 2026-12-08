import path from 'node:path';
import { config } from 'dotenv';

/**
 * e2e tests always run against the TEST database (DATABASE_URL_TEST),
 * never against the development database.
 */
export function loadTestEnv(): void {
  config({ path: path.resolve(import.meta.dirname, '../../../.env'), quiet: true });

  const testUrl = process.env.DATABASE_URL_TEST;
  if (!testUrl) {
    throw new Error(
      'DATABASE_URL_TEST is not set: e2e tests need a dedicated database (see .env.example).',
    );
  }
  if (process.env.DATABASE_URL && process.env.DATABASE_URL !== testUrl && !/test/i.test(testUrl)) {
    throw new Error(
      'DATABASE_URL_TEST must point to a test database (its name should contain "test").',
    );
  }

  process.env.DATABASE_URL = testUrl;
  process.env.NODE_ENV = 'test';
}
