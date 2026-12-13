import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from './users.services.js';

describe('UsersService', () => {
  let service: UsersService;
  const prisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    role: { findUnique: vi.fn() },
  };

  beforeEach(async () => {
    prisma.user.findUnique.mockReset();
    prisma.user.create.mockReset();
    prisma.user.update.mockReset();
    prisma.role.findUnique.mockReset();

    const moduleRef = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(UsersService);
  });

  it("refuse la création si l'email existe déjà", async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'u1' });

    await expect(
      service.create({
        firstName: 'Amel',
        lastName: 'Ben Salah',
        email: 'amel@sesame.com.tn',
        password: 'Motdepasse1',
        roleId: '11111111-1111-4111-8111-111111111111',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('la désactivation met isActive à false et incrémente tokenVersion', async () => {
    prisma.user.update.mockResolvedValue({ id: 'u1', isActive: false });

    await service.deactivate('u1');

    expect(prisma.user.update).toHaveBeenCalledTimes(1);
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'u1' },
        data: { isActive: false, tokenVersion: { increment: 1 } },
      }),
    );
  });

  it("la réactivation n'incrémente pas tokenVersion", async () => {
    prisma.user.update.mockResolvedValue({ id: 'u1', isActive: true });

    await service.activate('u1');

    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { isActive: true } }),
    );
  });
});
