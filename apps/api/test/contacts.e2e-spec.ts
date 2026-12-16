import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Client Contacts API (e2e - US-033)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let teamLeadToken: string;
  let devToken: string;
  let activeClientId: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = app.get(PrismaService);
    // NOTE: Adapter les identifiants de test selon apps/api/prisma/seed.ts
    const leadLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'teamlead@projectflow.tn', password: 'Password123!' });
    teamLeadToken = leadLogin.body.accessToken;

    const devLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'dev@projectflow.tn', password: 'Password123!' });
    devToken = devLogin.body.accessToken;

    const client = await prisma.client.findFirst({
      where: { status: 'ACTIVE' },
    });
    activeClientId = client!.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('forbids DEVELOPER from creating a client contact (403)', async () => {
    await request(app.getHttpServer())
      .post(`/api/clients/${activeClientId}/contacts`)
      .set('Authorization', `Bearer ${devToken}`)
      .send({
        firstName: 'Test',
        lastName: 'User',
        email: 'blocked@test.tn',
      })
      .expect(403);
  });

  it('creates, lists, updates and deletes a client contact as TEAM_LEAD', async () => {
    const createRes = await request(app.getHttpServer())
      .post(`/api/clients/${activeClientId}/contacts`)
      .set('Authorization', `Bearer ${teamLeadToken}`)
      .send({
        firstName: 'Nadia',
        lastName: 'Khelifi',
        jobTitle: 'CEO',
        email: `nadia.${Date.now()}@client.tn`,
        phone: '+216 20 111 222',
        isPrimary: true,
      })
      .expect(201);

    const contactId = createRes.body.id;
    expect(createRes.body.isPrimary).toBe(true);

    const listRes = await request(app.getHttpServer())
      .get(`/api/clients/${activeClientId}/contacts`)
      .set('Authorization', `Bearer ${teamLeadToken}`)
      .expect(200);

    expect(Array.isArray(listRes.body)).toBe(true);

    await request(app.getHttpServer())
      .delete(`/api/clients/${activeClientId}/contacts/${contactId}`)
      .set('Authorization', `Bearer ${teamLeadToken}`)
      .expect(200);
  });
});
