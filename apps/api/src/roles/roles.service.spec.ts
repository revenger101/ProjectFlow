import { Test } from '@nestjs/testing';
import { ROLE_CODES } from '@projectflow/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { RolesService } from './roles.service.js';

describe('RolesService', () => {
  let service: RolesService;
  const prisma = { role: { findMany: vi.fn() } };

  beforeEach(async () => {
    prisma.role.findMany.mockReset();
    const moduleRef = await Test.createTestingModule({
      providers: [RolesService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(RolesService);
  });

  it('returns the roles in display order, whatever the database order', async () => {
    const shuffled = [...ROLE_CODES]
      .reverse()
      .map((code) => ({ id: `id-${code}`, code, label: code }));
    prisma.role.findMany.mockResolvedValue(shuffled);

    const roles = await service.findAll();

    expect(roles.map((role) => role.code)).toEqual([...ROLE_CODES]);
  });

  it('selects only id, code and label', async () => {
    prisma.role.findMany.mockResolvedValue([]);
    await service.findAll();
    expect(prisma.role.findMany).toHaveBeenCalledWith({
      select: { id: true, code: true, label: true },
    });
  });
});
