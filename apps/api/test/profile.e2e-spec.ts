import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { hashPassword } from '../src/auth/password.util.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { seedRoles } from '../src/roles/roles.seed.js';
import { createTestApp } from './create-test-app.js';

describe('Profile (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let userId: string;
  let accessToken: string;
  const email = `profile-e2e-${Date.now()}@sesame.com.tn`;
  const password = 'ProfilePass1';

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    await seedRoles(prisma);

    const role = await prisma.role.findFirstOrThrow();
    const user = await prisma.user.create({
      data: {
        firstName: 'Yassine',
        lastName: 'Avant',
        email,
        passwordHash: await hashPassword(password),
        roleId: role.id,
      },
    });
    userId = user.id;

    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password })
      .expect(200);

    accessToken = (loginResponse.body as { accessToken: string }).accessToken;
  });

  afterAll(async () => {
    if (userId) {
      await prisma.user.deleteMany({ where: { id: userId } });
    }
    await app.close();
  });

  it('PATCH /api/users/me → 401 sans jeton JWT', async () => {
    await request(app.getHttpServer())
      .patch('/api/users/me')
      .send({ firstName: 'Anonyme', lastName: 'Test' })
      .expect(401);
  });

  it('PATCH /api/users/me → 200 met à jour le prénom et le nom', async () => {
    const response = await request(app.getHttpServer())
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ firstName: 'Yassine', lastName: 'Ben Salem' })
      .expect(200);

    expect(response.body).toMatchObject({
      id: userId,
      firstName: 'Yassine',
      lastName: 'Ben Salem',
      email,
    });

    const updated = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    expect(updated.firstName).toBe('Yassine');
    expect(updated.lastName).toBe('Ben Salem');
  });

  it('GET /api/users/me/projects → 200 retourne les projets de l’utilisateur connecté', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/users/me/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
  });
});
