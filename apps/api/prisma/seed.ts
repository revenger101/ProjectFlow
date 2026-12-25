/**
 * Database seed – run with `pnpm --filter api prisma db seed`.
 *
 * Sprint 1:
 *   - Shamseddine (T-012) creates the 7 roles (idempotent upsert);
 *   - Meriem (T-011) adds the Super Admin account (idempotent upsert),
 *     using SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD from the environment.
 */
import path from 'node:path';
import { config as loadEnv } from 'dotenv';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { seedRoles } from '../src/roles/roles.seed.js';
import { seedSkills } from '../src/members/skills.seed.js';

loadEnv({ path: path.resolve(import.meta.dirname, '../../../.env'), quiet: true });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set (see .env.example).');
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main(): Promise<void> {
  await prisma.$connect();

  // T-012: the roles come first, the Super Admin account needs them.
  await seedRoles(prisma);
  console.log('Seed: 7 roles created or updated.');

  // T-033 (Meriem): starting list of skills.
  await seedSkills(prisma);
  console.log('Seed: skills created.');
  
  // T-011 (Meriem): first Super Admin (idempotent, never overwrites an existing account).
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error(
      'SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD doivent être définis dans le fichier .env',
    );
  }

  const role = await prisma.role.findUniqueOrThrow({ where: { code: 'SUPER_ADMIN' } });
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      roleId: role.id,
    },
  });

  console.log(`Seed: Super Admin ready (${email}).`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());