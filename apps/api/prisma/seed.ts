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
import bcrypt from 'bcrypt';

loadEnv({ path: path.resolve(import.meta.dirname, '../../../.env'), quiet: true });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set (see .env.example).');
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main(): Promise<void> {
  await prisma.$connect();

  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD doivent être définis dans le fichier .env',
    );
  }


  const role = await prisma.role.upsert({
    where: { code: 'SUPER_ADMIN' },
    update: {},
    create: { code: 'SUPER_ADMIN', label: 'Super Administrateur' },
  });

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

  console.log(`Super Admin prêt : ${email}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
