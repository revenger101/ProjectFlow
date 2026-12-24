import { INestApplication } from '@nestjs/common';
import { CLIENT_STATUSES, CLIENT_TYPES, type ClientDto } from '@projectflow/shared';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { createTestApp } from './create-test-app.js';
import { seedRoles } from '../src/roles/roles.seed.js';
import { createUserWithToken } from './auth-helper.js';
describe('Clients (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let token: string;
  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    await seedRoles(prisma);
    ({ token } = await createUserWithToken(app, 'TEAM_LEAD'));
  });

  beforeEach(async () => {
    await prisma.client.deleteMany();
  });

  afterAll(async () => {
    await prisma.client.deleteMany();
    await app.close();
  });

  it('POST /api/clients → 201 with the created client (required fields only)', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/clients')
      .auth(token, { type: 'bearer' })
      .send({ name: 'Acme Tunisie', email: 'contact@acme.tn' })
      .expect(201);

    const client = response.body as ClientDto;
    expect(client).toEqual({
      id: expect.any(String),
      name: 'Acme Tunisie',
      type: 'ENTREPRISE',
      industry: null,
      legalForm: null,
      taxId: null,
      rne: null,
      email: 'contact@acme.tn',
      phone: null,
      website: null,
      address: null,
      city: null,
      postalCode: null,
      country: 'Tunisie',
      notes: null,
      status: 'ACTIF',
      archivedAt: null,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
    await expect(prisma.client.count()).resolves.toBe(1);
  });

  it('POST /api/clients → 201 with all the fields of §4.2', async () => {
    const payload = {
      name: '  Acme Tunisie  ',
      type: 'PARTICULIER',
      industry: 'Technologie',
      legalForm: 'SARL',
      taxId: '1234567/A/M/000',
      rne: '0123456X',
      email: ' Contact@Acme.tn ',
      phone: '+216 71 123 456',
      website: 'https://www.acme.tn',
      address: '12 rue du Lac Léman',
      city: 'Les Berges du Lac',
      postalCode: '1053',
      country: 'Tunisie',
      notes: 'Client satisfait',
    };

    const response = await request(app.getHttpServer())
      .post('/api/clients')
      .auth(token, { type: 'bearer' })
      .send(payload)
      .expect(201);

    const client = response.body as ClientDto;
    expect(client).toMatchObject({
      name: 'Acme Tunisie',
      type: 'PARTICULIER',
      industry: 'Technologie',
      legalForm: 'SARL',
      taxId: '1234567/A/M/000',
      rne: '0123456X',
      email: 'contact@acme.tn',
      phone: '+216 71 123 456',
      website: 'https://www.acme.tn',
      address: '12 rue du Lac Léman',
      city: 'Les Berges du Lac',
      postalCode: '1053',
      country: 'Tunisie',
      notes: 'Client satisfait',
      status: 'ACTIF',
    });
    expect(CLIENT_TYPES).toContain(client.type);
    expect(CLIENT_STATUSES).toContain(client.status);
  });

  it('POST /api/clients → 400 when a required field is missing', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/clients')
      .auth(token, { type: 'bearer' })
      .send({ email: 'contact@acme.tn' })
      .expect(400);

    expect(response.body.message).toContain('Le nom est obligatoire');
    await expect(prisma.client.count()).resolves.toBe(0);
  });

  it('POST /api/clients → 400 when the email is invalid', async () => {
    await request(app.getHttpServer())
      .post('/api/clients')
      .auth(token, { type: 'bearer' })
      .send({ name: 'Acme Tunisie', email: 'not-an-email' })
      .expect(400);
  });

  it('POST /api/clients → 400 when an unknown field is sent', async () => {
    await request(app.getHttpServer())
      .post('/api/clients')
      .auth(token, { type: 'bearer' })
      .send({ name: 'Acme Tunisie', email: 'contact@acme.tn', isAdmin: true })
      .expect(400);
  });

  it('POST /api/clients → 409 when the taxId is already used', async () => {
    const payload = { name: 'Acme Tunisie', email: 'contact@acme.tn', taxId: '1234567/A/M/000' };
    await request(app.getHttpServer())
      .post('/api/clients')
      .auth(token, { type: 'bearer' })
      .send(payload)
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/clients')
      .auth(token, { type: 'bearer' })
      .send({ ...payload, email: 'autre@acme.tn' })
      .expect(409);
    await expect(prisma.client.count()).resolves.toBe(1);
  });

  it('POST /api/clients is documented in Swagger', async () => {
    const response = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    expect(response.body.paths).toHaveProperty('/api/clients');
    expect(response.body.paths['/api/clients']).toHaveProperty('post');
  });
});
