import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { CDC_SECTIONS } from './cdc-sections.js';
import { CdcService } from './cdc.service.js';

describe('CdcService', () => {
  let service: CdcService;

  const prisma = {
    cdc: { create: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
    cdcVersion: { create: vi.fn() },
  };

  beforeEach(async () => {
    prisma.cdc.create.mockReset();
    prisma.cdc.findUnique.mockReset();
    prisma.cdc.update.mockReset();
    prisma.cdcVersion.create.mockReset();

    const moduleRef = await Test.createTestingModule({
      providers: [CdcService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(CdcService);
  });

  it('un CDC cr\u00e9\u00e9 contient toutes les sections du mod\u00e8le, vides', async () => {
    prisma.cdc.create.mockResolvedValue({ id: 'c1' });

    await service.create('p1', { clientId: 'cl1', title: 'CDC test' }, 'u1');

    const { data } = prisma.cdc.create.mock.calls[0][0];
    const expectedKeys = CDC_SECTIONS.map((s) => s.key).sort();
    expect(Object.keys(data.draftSections).sort()).toEqual(expectedKeys);
    expect(Object.values(data.draftSections).every((v) => v === '')).toBe(true);
    expect(prisma.cdcVersion.create).not.toHaveBeenCalled();
  });

  it("la sauvegarde d'une section ne cr\u00e9e pas de version", async () => {
    prisma.cdc.findUnique.mockResolvedValue({ draftSections: { contexte: '' } });
    prisma.cdc.update.mockResolvedValue({ id: 'c1', updatedAt: new Date() });

    await service.saveSection('c1', 'contexte', 'Mon contexte');

    expect(prisma.cdc.update).toHaveBeenCalledTimes(1);
    expect(prisma.cdcVersion.create).not.toHaveBeenCalled();
  });

  it("la sauvegarde d'une section garde les autres sections", async () => {
    prisma.cdc.findUnique.mockResolvedValue({
      draftSections: { contexte: '', budget: '5000 TND' },
    });
    prisma.cdc.update.mockResolvedValue({ id: 'c1', updatedAt: new Date() });

    await service.saveSection('c1', 'contexte', 'Mon contexte');

    expect(prisma.cdc.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'c1' },
        data: { draftSections: { contexte: 'Mon contexte', budget: '5000 TND' } },
      }),
    );
  });

  it('refuse une section inconnue et un CDC introuvable', async () => {
    await expect(service.saveSection('c1', 'nimporte-quoi', 'x')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prisma.cdc.update).not.toHaveBeenCalled();

    prisma.cdc.findUnique.mockResolvedValue(null);
    await expect(service.saveSection('c1', 'contexte', 'x')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.cdc.update).not.toHaveBeenCalled();
  });
});