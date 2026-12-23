import { INestApplication } from '@nestjs/common';
import { ROLE_CODES, ROLE_LABELS, type RoleDto } from '@projectflow/shared';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { seedRoles } from '../src/roles/roles.seed.js';
import { createTestApp } from './create-test-app.js';
import { createUserWithToken } from './auth-helper.js';
describe('Roles (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    // Run twice: the seed must be idempotent.
    await seedRoles(prisma);
    await seedRoles(prisma);
  });

  afterAll(async () => {
    await app.close();
  });

  it('the seed creates exactly 7 roles', async () => {
    await expect(prisma.role.count()).resolves.toBe(7);
  });

  it('GET /api/roles → 200 with the 7 roles in display order', async () => {
    const { token } = await createUserWithToken(app, 'SUPER_ADMIN');
    const response = await request(app.getHttpServer())
      .get('/api/roles')
      .auth(token, { type: 'bearer' })
      .expect(200);
    const roles = response.body as RoleDto[];

    expect(roles).toHaveLength(7);
    expect(roles.map((role) => role.code)).toEqual([...ROLE_CODES]);
    for (const role of roles) {
      expect(role).toEqual({
        id: expect.any(String),
        code: role.code,
        label: ROLE_LABELS[role.code],
      });
    }
  });

  it('GET /api/roles is documented in Swagger', async () => {
    const response = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    expect(response.body.paths).toHaveProperty('/api/roles');
  });
  it('GET /api/roles → 403 for a developer', async () => {
    const { token } = await createUserWithToken(app, 'DEVELOPER');
    await request(app.getHttpServer()).get('/api/roles').auth(token, { type: 'bearer' }).expect(403);
  });
});
