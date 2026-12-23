import { INestApplication } from '@nestjs/common';
import { ROLE_CODES } from '@projectflow/shared';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { seedRoles } from '../src/roles/roles.seed.js';
import { createUserWithToken } from './auth-helper.js';
import { createTestApp } from './create-test-app.js';

const NEW_EMAIL = 'nouveau@test.sje.tn';

describe('RBAC /api/users (e2e)', () => {
  let app: INestApplication<App>;
  let target: Awaited<ReturnType<typeof createUserWithToken>>;

  beforeAll(async () => {
    app = await createTestApp();
    const prisma = app.get(PrismaService);
    await seedRoles(prisma);
    await prisma.user.deleteMany({ where: { email: NEW_EMAIL } });
    target = await createUserWithToken(app, 'DEVELOPER', 'cible@test.sje.tn');
  });

  afterAll(async () => {
    await app.close();
  });

  const routes = [
    { method: 'post', path: '', success: 201 },
    { method: 'get', path: '', success: 200 },
    { method: 'get', path: '/:id', success: 200 },
    { method: 'patch', path: '/:id', success: 200 },
    { method: 'patch', path: '/:id/deactivate', success: 200 },
    { method: 'patch', path: '/:id/activate', success: 200 },
  ] as const;

  const call = (method: 'get' | 'post' | 'patch', path: string) =>
    request(app.getHttpServer())[method](`/api/users${path.replace(':id', target.id)}`);

  describe.each(routes)('$method /api/users$path', ({ method, path, success }) => {
    it('401 sans jeton', async () => {
      await call(method, path).expect(401);
    });

    it.each(ROLE_CODES.filter((role) => role !== 'SUPER_ADMIN'))('403 pour %s', async (role) => {
      const { token } = await createUserWithToken(app, role);
      await call(method, path).auth(token, { type: 'bearer' }).expect(403);
    });

    it(`${success} pour SUPER_ADMIN`, async () => {
      const { token } = await createUserWithToken(app, 'SUPER_ADMIN');
      const body =
        method === 'post'
          ? {
              firstName: 'Nouveau',
              lastName: 'Membre',
              email: NEW_EMAIL,
              password: 'Password123',
              roleId: target.roleId,
            }
          : path === '/:id' && method === 'patch'
            ? { firstName: 'Modifié' }
            : undefined;
      await call(method, path).auth(token, { type: 'bearer' }).send(body).expect(success);
    });
  });
});
