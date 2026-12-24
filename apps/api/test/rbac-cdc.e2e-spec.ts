import { INestApplication } from '@nestjs/common';
import { ROLE_CODES } from '@projectflow/shared';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { seedRoles } from '../src/roles/roles.seed.js';
import { createUserWithToken } from './auth-helper.js';
import { createTestApp } from './create-test-app.js';

const ID = '00000000-0000-4000-8000-000000000000';
const ADMIN = ['SUPER_ADMIN', 'TEAM_LEAD'];
const ALL = [...ROLE_CODES] as string[];
const ROUTES = [
  { method: 'post', url: `/api/projects/${ID}/cdc`, allowed: ADMIN },
  { method: 'get', url: `/api/projects/${ID}/cdc`, allowed: ALL },
  { method: 'get', url: `/api/cdc/${ID}`, allowed: ALL },
  { method: 'patch', url: `/api/cdc/${ID}/sections/test`, allowed: ADMIN },
] as const;

describe('RBAC CDC (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
    await seedRoles(app.get(PrismaService));
  });

  afterAll(async () => {
    await app.close();
  });

  describe.each(ROUTES)('$method $url', ({ method, url, allowed }) => {
    it('401 sans jeton', async () => {
      await request(app.getHttpServer())[method](url).expect(401);
    });

    it.each(ROLE_CODES)('applique la matrice pour %s', async (role) => {
      const { token } = await createUserWithToken(app, role);
      const { status } = await request(app.getHttpServer())[method](url).auth(token, { type: 'bearer' });

      if ((allowed as readonly string[]).includes(role)) expect([401, 403]).not.toContain(status);
      else expect(status).toBe(403);
    });
  });
});