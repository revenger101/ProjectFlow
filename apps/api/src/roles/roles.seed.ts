import { ROLE_CODES, ROLE_LABELS } from '@projectflow/shared';
import type { PrismaClient } from '../generated/prisma/client.js';

/**
 * Creates the 7 roles, or updates their label (idempotent: safe to run several times).
 * Used by prisma/seed.ts and by the e2e tests.
 */
export async function seedRoles(prisma: Pick<PrismaClient, 'role'>): Promise<void> {
  for (const code of ROLE_CODES) {
    await prisma.role.upsert({
      where: { code },
      update: { label: ROLE_LABELS[code] },
      create: { code, label: ROLE_LABELS[code] },
    });
  }
}
