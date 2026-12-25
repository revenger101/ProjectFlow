import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { MembersService } from './members.service.js';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const SKILL_ID = '22222222-2222-4222-8222-222222222222';

const memberRow = {
  id: USER_ID,
  firstName: 'Amel',
  lastName: 'Ben Salah',
  email: 'amel@sesame.com.tn',
  avatarUrl: null,
  role: { id: 'r1', code: 'DEVELOPER', label: 'Développeur' },
  memberProfile: {
    pole: 'Développement',
    weeklyHours: 20,
    bio: null,
    skills: [{ level: 3, skill: { id: SKILL_ID, name: 'Backend', category: 'Technique' } }],
  },
};

describe('MembersService', () => {
  let service: MembersService;

  const prisma = {
    user: { findMany: vi.fn(), findFirst: vi.fn() },
    skill: { findMany: vi.fn() },
    memberProfile: { upsert: vi.fn() },
    memberSkill: { deleteMany: vi.fn(), createMany: vi.fn() },
    $transaction: vi.fn(),
  };

  beforeEach(async () => {
    for (const model of [prisma.user, prisma.skill, prisma.memberProfile, prisma.memberSkill]) {
      for (const fn of Object.values(model)) fn.mockReset();
    }
    prisma.$transaction.mockReset();
    prisma.$transaction.mockImplementation((callback: (tx: typeof prisma) => unknown) =>
      callback(prisma),
    );

    const moduleRef = await Test.createTestingModule({
      providers: [MembersService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(MembersService);
  });

  it('renvoie un profil vide pour un membre qui n’en a pas encore', async () => {
    prisma.user.findFirst.mockResolvedValue({ ...memberRow, memberProfile: null });

    const member = await service.getProfile(USER_ID);

    expect(member.profile).toEqual({ pole: null, weeklyHours: 0, bio: null, skills: [] });
  });

  it("renvoie 404 si l'utilisateur n'est pas un membre", async () => {
    prisma.user.findFirst.mockResolvedValue(null);

    await expect(service.getProfile(USER_ID)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.updateProfile(USER_ID, { weeklyHours: 10 })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.memberProfile.upsert).not.toHaveBeenCalled();
  });

  it('refuse une compétence qui n’existe pas', async () => {
    prisma.user.findFirst.mockResolvedValue({ id: USER_ID });
    prisma.skill.findMany.mockResolvedValue([]);

    await expect(
      service.updateProfile(USER_ID, { skills: [{ skillId: SKILL_ID, level: 3 }] }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.memberProfile.upsert).not.toHaveBeenCalled();
  });

  it('crée le profil et remplace les compétences', async () => {
    prisma.user.findFirst
      .mockResolvedValueOnce({ id: USER_ID }) // vérification du membre
      .mockResolvedValueOnce(memberRow); // relecture du profil
    prisma.skill.findMany.mockResolvedValue([{ id: SKILL_ID }]);
    prisma.memberProfile.upsert.mockResolvedValue({ id: 'p1' });

    const member = await service.updateProfile(USER_ID, {
      pole: 'Développement',
      weeklyHours: 20,
      skills: [{ skillId: SKILL_ID, level: 3 }],
    });

    expect(prisma.memberProfile.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: USER_ID },
        create: expect.objectContaining({ userId: USER_ID, weeklyHours: 20 }),
      }),
    );
    expect(prisma.memberSkill.deleteMany).toHaveBeenCalledWith({
      where: { memberProfileId: 'p1' },
    });
    expect(prisma.memberSkill.createMany).toHaveBeenCalledWith({
      data: [{ memberProfileId: 'p1', skillId: SKILL_ID, level: 3 }],
    });
    expect(member.profile.skills).toEqual([
      { skillId: SKILL_ID, name: 'Backend', category: 'Technique', level: 3 },
    ]);
  });

  it("ne touche pas aux compétences quand `skills` est absent", async () => {
    prisma.user.findFirst
      .mockResolvedValueOnce({ id: USER_ID })
      .mockResolvedValueOnce(memberRow);
    prisma.memberProfile.upsert.mockResolvedValue({ id: 'p1' });

    await service.updateProfile(USER_ID, { weeklyHours: 12 });

    expect(prisma.memberSkill.deleteMany).not.toHaveBeenCalled();
    expect(prisma.memberSkill.createMany).not.toHaveBeenCalled();
  });
});
