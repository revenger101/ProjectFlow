import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { SkillsService } from './skills.service.js';

describe('SkillsService', () => {
  let service: SkillsService;

  const prisma = {
    skill: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    memberSkill: { count: vi.fn() },
  };

  beforeEach(async () => {
    for (const model of [prisma.skill, prisma.memberSkill]) {
      for (const fn of Object.values(model)) fn.mockReset();
    }

    const moduleRef = await Test.createTestingModule({
      providers: [SkillsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(SkillsService);
  });

  it('refuse une compétence dont le nom existe déjà', async () => {
    prisma.skill.findUnique.mockResolvedValue({ id: 's1' });

    await expect(service.create({ name: 'Backend' })).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.skill.create).not.toHaveBeenCalled();
  });

  it('crée une compétence', async () => {
    prisma.skill.findUnique.mockResolvedValue(null);
    prisma.skill.create.mockResolvedValue({ id: 's1', name: 'Backend', category: 'Technique' });

    await service.create({ name: 'Backend', category: 'Technique' });

    expect(prisma.skill.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: { name: 'Backend', category: 'Technique' } }),
    );
  });

  it('refuse la suppression d’une compétence utilisée par des membres', async () => {
    prisma.skill.findUnique.mockResolvedValue({ id: 's1', name: 'Backend', category: null });
    prisma.memberSkill.count.mockResolvedValue(2);

    await expect(service.remove('s1')).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.skill.delete).not.toHaveBeenCalled();
  });

  it('supprime une compétence inutilisée', async () => {
    prisma.skill.findUnique.mockResolvedValue({ id: 's1', name: 'Backend', category: null });
    prisma.memberSkill.count.mockResolvedValue(0);
    prisma.skill.delete.mockResolvedValue({});

    await service.remove('s1');

    expect(prisma.skill.delete).toHaveBeenCalledWith({ where: { id: 's1' } });
  });

  it('renvoie 404 pour une compétence inconnue', async () => {
    prisma.skill.findUnique.mockResolvedValue(null);

    await expect(service.findOne('inconnue')).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.remove('inconnue')).rejects.toBeInstanceOf(NotFoundException);
  });
});
