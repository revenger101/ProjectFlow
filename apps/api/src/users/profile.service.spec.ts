import { access, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { MAX_PROFILE_AVATAR_SIZE_BYTES } from './profile-avatar-validation.js';
import { ProfileService } from './profile.service.js';

describe('ProfileService', () => {
  let service: ProfileService;
  let tempDir: string;

  const prisma = {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    project: {
      findMany: vi.fn(),
    },
  };

  beforeEach(async () => {
    prisma.user.findUnique.mockReset();
    prisma.user.update.mockReset();
    prisma.project.findMany.mockReset();
    tempDir = await mkdtemp(path.join(os.tmpdir(), 'projectflow-profile-'));
    vi.spyOn(process, 'cwd').mockReturnValue(tempDir);

    const moduleRef = await Test.createTestingModule({
      providers: [ProfileService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(ProfileService);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(tempDir, { recursive: true, force: true });
  });

  it('met à jour le prénom et le nom du profil', async () => {
    const updatedUser = {
      id: 'u1',
      firstName: 'Yassine',
      lastName: 'Ben Salem',
      email: 'yassine@sesame.com.tn',
      avatarUrl: null,
      isActive: true,
    };
    prisma.user.update.mockResolvedValue(updatedUser);

    const result = await service.updateProfile('u1', {
      firstName: 'Yassine',
      lastName: 'Ben Salem',
    });

    expect(result).toEqual(updatedUser);
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'u1' },
        data: { firstName: 'Yassine', lastName: 'Ben Salem' },
      }),
    );
  });

  it("refuse le changement de mot de passe si l'ancien mot de passe est incorrect", async () => {
    const currentHash = await bcrypt.hash('OldPass123', 4);
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', passwordHash: currentHash });

    await expect(
      service.changePassword('u1', {
        currentPassword: 'WrongPassword1',
        newPassword: 'NewPass123',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("enregistre un nouveau mot de passe haché lorsque l'ancien mot de passe est valide", async () => {
    const currentHash = await bcrypt.hash('OldPass123', 4);
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', passwordHash: currentHash });
    prisma.user.update.mockResolvedValue({ id: 'u1' });

    const result = await service.changePassword('u1', {
      currentPassword: 'OldPass123',
      newPassword: 'NewPass123',
    });

    expect(result).toEqual({ message: 'Mot de passe mis à jour.' });
    expect(prisma.user.update).toHaveBeenCalledTimes(1);
    const updateCall = prisma.user.update.mock.calls[0]?.[0] as {
      data: { passwordHash: string };
    };
    expect(updateCall.data.passwordHash).not.toBe('NewPass123');
    await expect(bcrypt.compare('NewPass123', updateCall.data.passwordHash)).resolves.toBe(true);
  });

  it('refuse une photo de plus de 2 Mo', async () => {
    await expect(
      service.uploadAvatar('u1', {
        mimetype: 'image/png',
        size: MAX_PROFILE_AVATAR_SIZE_BYTES + 1,
        buffer: Buffer.from('oversized'),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('refuse un format de photo non supporté', async () => {
    await expect(
      service.uploadAvatar('u1', {
        mimetype: 'image/webp',
        size: 1024,
        buffer: Buffer.from('webp'),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('enregistre la photo sur disque et supprime lancienne photo locale', async () => {
    const avatarsDir = path.join(tempDir, 'uploads', 'avatars');
    const previousFile = path.join(avatarsDir, 'old-avatar.jpg');
    await import('node:fs/promises').then((fs) => fs.mkdir(avatarsDir, { recursive: true }));
    await writeFile(previousFile, Buffer.from('old'));

    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      avatarUrl: '/uploads/avatars/old-avatar.jpg',
    });
    prisma.user.update.mockImplementation((args: { data: { avatarUrl: string } }) => ({
      id: 'u1',
      avatarUrl: args.data.avatarUrl,
    }));

    const result = await service.uploadAvatar('u1', {
      mimetype: 'image/png',
      size: 512,
      buffer: Buffer.from('new-png'),
    });

    expect(result.avatarUrl).toMatch(/^\/uploads\/avatars\/u1-.*\.png$/);
    const savedFilename = path.basename(result.avatarUrl!);
    await expect(access(path.join(avatarsDir, savedFilename))).resolves.toBeUndefined();
    await expect(access(previousFile)).rejects.toThrow();
  });

  it("lève NotFoundException si l'utilisateur n'existe pas", async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.getProfile('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('retourne les projets où l’utilisateur est Team Lead ou membre', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'u1' });
    prisma.project.findMany.mockResolvedValue([
      {
        id: 'p1',
        name: 'ProjectFlow',
        status: 'EN_DEVELOPPEMENT',
        teamLeadId: 'u1',
        client: { id: 'c1', name: 'Sesame JE' },
      },
      {
        id: 'p2',
        name: 'Portail Client',
        status: 'PLANIFICATION',
        teamLeadId: 'u2',
        client: { id: 'c2', name: 'Acme' },
      },
    ]);

    const result = await service.getMyProjects('u1');

    expect(prisma.project.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          OR: [{ teamLeadId: 'u1' }, { members: { some: { userId: 'u1' } } }],
        },
      }),
    );
    expect(result).toEqual([
      {
        id: 'p1',
        name: 'ProjectFlow',
        status: 'EN_DEVELOPPEMENT',
        client: { id: 'c1', name: 'Sesame JE' },
        isTeamLead: true,
      },
      {
        id: 'p2',
        name: 'Portail Client',
        status: 'PLANIFICATION',
        client: { id: 'c2', name: 'Acme' },
        isTeamLead: false,
      },
    ]);
  });

  it('lève NotFoundException pour getMyProjects si l’utilisateur est introuvable', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.getMyProjects('missing')).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.project.findMany).not.toHaveBeenCalled();
  });
});
