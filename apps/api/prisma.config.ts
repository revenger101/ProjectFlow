import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Variables are read from the monorepo root .env (see .env.example).
// In Docker and CI they come from the environment, and dotenv never overrides them.
const dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(dirname, '../../.env'), quiet: true });

export default defineConfig({
  // Multi-file schema: one .prisma file per domain in prisma/schema/
  schema: 'prisma/schema',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // `prisma generate` does not need a database: the fallback lets it run without .env (CI, Docker build).
    url:
      process.env.DATABASE_URL ?? 'postgresql://placeholder:placeholder@localhost:5432/placeholder',
  },
});
