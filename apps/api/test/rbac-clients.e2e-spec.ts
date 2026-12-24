import { INestApplication } from '@nestjs/common';
import { ROLE_CODES } from '@projectflow/shared';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { seedRoles } from '../src/roles/roles.seed.js';
import { createUserWithToken } from './auth-helper.js';
import { createTestApp } from './create-test-app.js';

const ALLOWED = ['SUPER_ADMIN', 'TEAM_LEAD'];

describe('RBAC /api/clients (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
    await seedRoles(app.get(PrismaService));
  });

  afterAll(async () => {
    await app.get(PrismaService).client.deleteMany();
    await app.close();
  });

  it('401 sans jeton', async () => {
    await request(app.getHttpServer()).get('/api/clients').expect(401);
    await request(app.getHttpServer()).post('/api/clients').expect(401);
  });

  it.each(ROLE_CODES)('applique la matrice pour %s', async (role) => {
    const { token } = await createUserWithToken(app, role);
    const allowed = ALLOWED.includes(role);

    await request(app.getHttpServer())
      .get('/api/clients')
      .auth(token, { type: 'bearer' })
      .expect(allowed ? 200 : 403);

    await request(app.getHttpServer())
      .post('/api/clients')
      .auth(token, { type: 'bearer' })
      .send({ name: `Client ${role}`, email: `${role.toLowerCase()}@client.tn` })
      .expect(allowed ? 201 : 403);
  });
});
