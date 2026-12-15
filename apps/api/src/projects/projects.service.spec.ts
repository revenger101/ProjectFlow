import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProjectsService } from './projects.service.js';

const NOW = new Date('2026-12-21T10:00:00.000Z');
const CLIENT_ID = '550e8400-e29b-41d4-a716-446655440000';
const TEAM_LEAD_ID = '550e8400-e29b-41d4-a716-446655440001';
const MEMBER_ID = '550e8400-e29b-41d4-a716-446655440002';
const PROJECT_ID = '550e8400-e29b-41d4-a716-446655440010';

function storedProject(overrides: Record<string, unknown> = {}) {
  return {
    id: PROJECT_ID,
    name: 'Plateforme ProjectFlow',
    clientId: CLIENT_ID,
    client: { id: CLIENT_ID, name: 'Acme Tunisie', status: 'ACTIF' },
    teamLeadId: TEAM_LEAD_ID,
    teamLead: {
      id: TEAM_LEAD_ID,
      firstName: 'Mohamed',
      lastName: 'Ben Ali',
      email: 'lead@sje.tn',
    },
    description: null,
    objectives: null,
    startDate: new Date('2026-12-21T00:00:00.000Z'),
    deadline: new Date('2027-02-01T00:00:00.000Z'),
    budget: 4500,
    priority: 'MOYENNE' as const,
    status: 'PROPOSITION' as const,
    technologies: ['Next.js', 'NestJS'],
    gitUrl: 'https://github.com/revenger101/ProjectFlow',
    members: [
      {
        userId: MEMBER_ID,
        joinedAt: NOW,
        user: {
          id: MEMBER_ID,
          firstName: 'Salmen',
          lastName: 'BA',
          email: 'salmen@sje.tn',
        },
      },
    ],
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

describe('ProjectsService', () => {
  let service: ProjectsService;
  const prisma = {
    client: { findUnique: vi.fn() },
    user: { findUnique: vi.fn(), findMany: vi.fn() },
    project: { create: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
    projectStatusHistory: { create: vi.fn(), findMany: vi.fn() },
    $transaction: vi.fn(),
  };

  beforeEach(async () => {
    prisma.client.findUnique.mockReset();
    prisma.user.findUnique.mockReset();
    prisma.user.findMany.mockReset();
    prisma.project.create.mockReset();
    prisma.project.findUnique.mockReset();
    prisma.project.update.mockReset();
    prisma.projectStatusHistory.create.mockReset();
    prisma.projectStatusHistory.findMany.mockReset();
    prisma.$transaction.mockReset();

    const moduleRef = await Test.createTestingModule({
      providers: [ProjectsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = moduleRef.get(ProjectsService);
  });

  it('creates a project with default PROPOSITION status and returns relations', async () => {
    prisma.client.findUnique.mockResolvedValue({ id: CLIENT_ID, status: 'ACTIF' });
    prisma.user.findUnique.mockResolvedValue({
      id: TEAM_LEAD_ID,
      isActive: true,
      role: { code: 'TEAM_LEAD' },
    });
    prisma.user.findMany.mockResolvedValue([{ id: MEMBER_ID }]);
    prisma.project.create.mockResolvedValue(storedProject());

    const result = await service.create({
      name: 'Plateforme ProjectFlow',
      clientId: CLIENT_ID,
      teamLeadId: TEAM_LEAD_ID,
      startDate: '2026-12-21',
      deadline: '2027-02-01',
      budget: 4500,
      technologies: ['Next.js', 'NestJS'],
      gitUrl: 'https://github.com/revenger101/ProjectFlow',
      memberIds: [MEMBER_ID],
    });

    expect(prisma.project.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'Plateforme ProjectFlow',
          clientId: CLIENT_ID,
          teamLeadId: TEAM_LEAD_ID,
          status: 'PROPOSITION',
          members: { create: [{ userId: MEMBER_ID }] },
        }),
      }),
    );
    expect(result.status).toBe('PROPOSITION');
    expect(result.budget).toBe(4500);
    expect(result.members).toHaveLength(1);
  });

  it('rejects creation when the client does not exist', async () => {
    prisma.client.findUnique.mockResolvedValue(null);

    await expect(
      service.create({
        name: 'Projet test',
        clientId: CLIENT_ID,
        teamLeadId: TEAM_LEAD_ID,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.project.create).not.toHaveBeenCalled();
  });

  it('rejects creation when the client is ARCHIVE', async () => {
    prisma.client.findUnique.mockResolvedValue({ id: CLIENT_ID, status: 'ARCHIVE' });

    await expect(
      service.create({
        name: 'Projet client archivé',
        clientId: CLIENT_ID,
        teamLeadId: TEAM_LEAD_ID,
      }),
    ).rejects.toThrow(/actif/i);

    expect(prisma.project.create).not.toHaveBeenCalled();
  });

  it('rejects creation when deadline is before or equal to startDate', async () => {
    await expect(
      service.create({
        name: 'Projet dates invalides',
        clientId: CLIENT_ID,
        teamLeadId: TEAM_LEAD_ID,
        startDate: '2027-02-01',
        deadline: '2027-01-15',
      }),
    ).rejects.toThrow(/deadline/i);

    expect(prisma.client.findUnique).not.toHaveBeenCalled();
    expect(prisma.project.create).not.toHaveBeenCalled();
  });

  it('rejects creation when Team Lead does not have TEAM_LEAD role', async () => {
    prisma.client.findUnique.mockResolvedValue({ id: CLIENT_ID, status: 'ACTIF' });
    prisma.user.findUnique.mockResolvedValue({
      id: TEAM_LEAD_ID,
      isActive: true,
      role: { code: 'DEVELOPER' },
    });

    await expect(
      service.create({
        name: 'Projet mauvais lead',
        clientId: CLIENT_ID,
        teamLeadId: TEAM_LEAD_ID,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.project.create).not.toHaveBeenCalled();
  });

  it('returns a project by id and throws 404 when missing', async () => {
    prisma.project.findUnique.mockResolvedValueOnce(storedProject()).mockResolvedValueOnce(null);

    const project = await service.findOne(PROJECT_ID);
    expect(project.id).toBe(PROJECT_ID);
    expect(project.status).toBe('PROPOSITION');

    await expect(service.findOne(PROJECT_ID)).rejects.toBeInstanceOf(NotFoundException);
  });
});
