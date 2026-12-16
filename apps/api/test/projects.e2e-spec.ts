import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module';

describe('Projects List API (e2e - US-102)', () => {
  let app: INestApplication;
  let teamLeadToken: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'teamlead@projectflow.tn', password: 'Password123!' });
    teamLeadToken = login.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects unauthenticated access (401)', async () => {
    await request(app.getHttpServer()).get('/api/projects').expect(401);
  });

  it('returns paginated projects with filters', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/projects?page=1&limit=10&status=PROPOSITION')
      .set('Authorization', `Bearer ${teamLeadToken}`)
      .expect(200);

    expect(res.body).toHaveProperty('data');
    expect(res.body).toHaveProperty('meta');
    expect(res.body.meta.page).toBe(1);
    expect(res.body.meta.limit).toBe(10);
  });
});
