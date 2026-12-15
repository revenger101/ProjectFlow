import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { type ProjectDto } from '@projectflow/shared';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { hashPassword } from '../src/auth/password.util.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { seedRoles } from '../src/roles/roles.seed.js';
import { createTestApp } from './create-test-app.js';

describe('Projects (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;
  let accessToken: string;
  let teamLeadId: string;
  let memberId: string;
  let activeClientId: string;
  let archivedClientId: string;

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
    jwtService = app.get(JwtService);
  });

  beforeEach(async () => {
    await prisma.projectStatusHistory.deleteMany();
    await prisma.projectMember.deleteMany();
    await prisma.project.deleteMany();
    await prisma.client.deleteMany();
    await prisma.user.deleteMany();

    await seedRoles(prisma);

    const teamLeadRole = await prisma.role.findUniqueOrThrow({ where: { code: 'TEAM_LEAD' } });
    const devRole = await prisma.role.findUniqueOrThrow({ where: { code: 'DEVELOPER' } });
    const passwordHash = await hashPassword('Password123!');

    const teamLead = await prisma.user.create({
      data: {
        firstName: 'Mohamed',
        lastName: 'Lead',
        email: 'lead@sje.tn',
        passwordHash,
        roleId: teamLeadRole.id,
      },
    });
    teamLeadId = teamLead.id;

    const developer = await prisma.user.create({
      data: {
        firstName: 'Salmen',
        lastName: 'Dev',
        email: 'dev@sje.tn',
        passwordHash,
        roleId: devRole.id,
      },
    });
    memberId = developer.id;

    accessToken = await jwtService.signAsync({
      sub: teamLead.id,
      role: 'TEAM_LEAD',
      tokenVersion: teamLead.tokenVersion,
    });

    const activeClient = await prisma.client.create({
      data: {
        name: 'Client Actif SJE',
        email: 'actif@client.tn',
        status: 'ACTIF',
      },
    });
    activeClientId = activeClient.id;

    const archivedClient = await prisma.client.create({
      data: {
        name: 'Client Archivé SJE',
        email: 'archive@client.tn',
        status: 'ARCHIVE',
        archivedAt: new Date(),
      },
    });
    archivedClientId = archivedClient.id;
  });

  afterAll(async () => {
    await prisma.projectStatusHistory.deleteMany();
    await prisma.projectMember.deleteMany();
    await prisma.project.deleteMany();
    await prisma.client.deleteMany();
    await prisma.user.deleteMany();
    await app.close();
  });

  it('POST /api/projects → 201 creates a project with default PROPOSITION status and GET /api/projects/:id returns it', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'ProjectFlow MVP',
        clientId: activeClientId,
        teamLeadId,
        description: 'Plateforme interne SJE',
        objectives: 'Livrer le MVP',
        startDate: '2026-12-21',
        deadline: '2027-02-01',
        budget: 5000,
        priority: 'HAUTE',
        technologies: ['Next.js', 'NestJS'],
        gitUrl: 'https://github.com/revenger101/ProjectFlow',
        memberIds: [memberId],
      })
      .expect(201);

    const project = response.body as ProjectDto;
    expect(project.status).toBe('PROPOSITION');
    expect(project.priority).toBe('HAUTE');
    expect(project.clientId).toBe(activeClientId);
    expect(project.teamLeadId).toBe(teamLeadId);
    expect(project.members).toHaveLength(1);

    const fetched = await request(app.getHttpServer())
      .get(`/api/projects/${project.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect((fetched.body as ProjectDto).id).toBe(project.id);
  });

  it('POST /api/projects → 400 when clientId is missing', async () => {
    await request(app.getHttpServer())
      .post('/api/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Projet sans client',
        teamLeadId,
      })
      .expect(400);
  });

  it('POST /api/projects → 400 when client is archived', async () => {
    await request(app.getHttpServer())
      .post('/api/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Projet client archivé',
        clientId: archivedClientId,
        teamLeadId,
      })
      .expect(400);
  });

  it('POST /api/projects → 400 when deadline is earlier than startDate', async () => {
    await request(app.getHttpServer())
      .post('/api/projects')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Projet dates invalides',
        clientId: activeClientId,
        teamLeadId,
        startDate: '2027-02-01',
        deadline: '2027-01-10',
      })
      .expect(400);
  });
});
