import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { RoleCode } from '@projectflow/shared';
import { App } from 'supertest/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

/** Crée (ou réinitialise) un utilisateur de test avec ce rôle et renvoie son jeton. */
export async function createUserWithToken(
  app: INestApplication<App>,
  role: RoleCode,
  email = `${role.toLowerCase()}@test.sje.tn`,
) {
  const prisma = app.get(PrismaService);
  const { id: roleId } = await prisma.role.findUniqueOrThrow({ where: { code: role } });
  const user = await prisma.user.upsert({
    where: { email },
    update: { roleId, isActive: true },
    create: { email, roleId, firstName: 'Test', lastName: role, passwordHash: 'unused' },
  });
  const token = app.get(JwtService).sign({ sub: user.id, role, tokenVersion: user.tokenVersion });
  return { id: user.id, roleId, token };
}
