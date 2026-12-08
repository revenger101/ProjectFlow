/**
 * Database seed – run with `pnpm --filter api prisma db seed`.
 *
 * Sprint 0: only checks the connection.
 * Sprint 1: Meriem (T-011) adds the Super Admin account (idempotent upsert),
 * using SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD from the environment.
 */
import path from 'node:path';
import { config as loadEnv } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

loadEnv({ path: path.resolve(import.meta.dirname, '../../../.env'), quiet: true });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set (see .env.example).');
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main(): Promise<void> {
  await prisma.$connect();
  // T-011 (Meriem): upsert the Super Admin here.
  console.log('Seed: nothing to seed yet (Super Admin added in T-011).');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
