import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../prisma/prisma.service.js';
import { CDC_SECTIONS } from './cdc-sections.js';
import { CdcController } from './cdc.controller.js';
import { CdcService } from './cdc.service.js';

describe('CdcService', () => {
  let service: CdcService;

  const prisma = {
    $transaction: vi.fn(),
    cdc: { create: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
    cdcVersion: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(async () => {
    prisma.$transaction.mockReset();
    prisma.cdc.create.mockReset();
    prisma.cdc.findUnique.mockReset();
    prisma.cdc.update.mockReset();
    prisma.cdcVersion.create.mockReset();
    prisma.cdcVersion.findMany.mockReset();
    prisma.cdcVersion.findUnique.mockReset();
    prisma.cdcVersion.update.mockReset();
    prisma.cdcVersion.delete.mockReset();

    prisma.$transaction.mockImplementation(
      async (callback: (tx: typeof prisma) => Promise<unknown>) => callback(prisma),
    );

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

  describe('versions du CDC (US-052)', () => {
    const author = { id: 'u1', firstName: 'Yassine', lastName: 'Dev', email: 'y@sje.tn' };

    it('les num\u00e9ros de version se suivent sans trou (v1, v2, v3)', async () => {
      let currentVersionNumber = 0;
      const draftSections = { contexte: 'Initial' };
      const created: Array<{ number: number; sections: Record<string, string>; comment: string | null }> = [];

      prisma.cdc.findUnique.mockImplementation(() =>
        Promise.resolve({ id: 'c1', draftSections }),
      );
      prisma.cdc.update.mockImplementation(
        ({ data }: { data: { currentVersionNumber: { increment: number } } }) => {
          currentVersionNumber += data.currentVersionNumber.increment;
          return Promise.resolve({ currentVersionNumber });
        },
      );
      prisma.cdcVersion.create.mockImplementation(
        ({
          data,
        }: {
          data: {
            cdcId: string;
            number: number;
            sections: Record<string, string>;
            authorId: string;
            comment: string | null;
          };
        }) => {
          created.push({
            number: data.number,
            sections: data.sections,
            comment: data.comment,
          });
          return Promise.resolve({
            id: `v${data.number}`,
            ...data,
            author,
            createdAt: new Date('2026-12-26T10:00:00.000Z'),
          });
        },
      );

      const v1 = await service.createVersion('c1', { comment: '  Premi\u00e8re version  ' }, 'u1');
      draftSections.contexte = 'Deuxi\u00e8me \u00e9tat';
      const v2 = await service.createVersion('c1', { comment: '   ' }, 'u1');
      draftSections.contexte = 'Troisi\u00e8me \u00e9tat';
      const v3 = await service.createVersion('c1', {}, 'u1');

      expect([v1.number, v2.number, v3.number]).toEqual([1, 2, 3]);
      expect(currentVersionNumber).toBe(3);
      expect(v1.comment).toBe('Premi\u00e8re version');
      expect(v2.comment).toBeNull();
      expect(v3.comment).toBeNull();
      expect(v1.isCurrent).toBe(true);
      expect(prisma.$transaction).toHaveBeenCalledTimes(3);
      expect(created.map((c) => c.number)).toEqual([1, 2, 3]);
    });

    it('une ancienne version reste fig\u00e9e et n\u2019est pas modifiable', async () => {
      const draftSections = { contexte: 'Texte v1', budget: '3000 TND' };
      const savedSnapshots: Record<number, Record<string, string>> = {};

      prisma.cdc.findUnique.mockImplementation(() =>
        Promise.resolve({ id: 'c1', draftSections }),
      );
      prisma.cdc.update.mockResolvedValue({ id: 'c1', currentVersionNumber: 1, updatedAt: new Date() });
      prisma.cdcVersion.create.mockImplementation(
        ({
          data,
        }: {
          data: {
            cdcId: string;
            number: number;
            sections: Record<string, string>;
            authorId: string;
            comment: string | null;
          };
        }) => {
          savedSnapshots[data.number] = data.sections;
          return Promise.resolve({
            id: 'v1',
            ...data,
            author,
            createdAt: new Date('2026-12-26T10:00:00.000Z'),
          });
        },
      );

      await service.createVersion('c1', { comment: 'Version fig\u00e9e' }, 'u1');

      // Mutate the draft and save a section after versioning
      draftSections.contexte = 'Texte modifi\u00e9';
      await service.saveSection('c1', 'contexte', 'Texte modifi\u00e9');

      // The frozen snapshot of v1 must remain intact
      expect(savedSnapshots[1]).toEqual({ contexte: 'Texte v1', budget: '3000 TND' });
      expect(prisma.cdcVersion.update).not.toHaveBeenCalled();
      expect(prisma.cdcVersion.delete).not.toHaveBeenCalled();

      // Neither the service nor the controller exposes update/delete operations on versions
      expect('updateVersion' in service).toBe(false);
      expect('deleteVersion' in service).toBe(false);
      expect('updateVersion' in CdcController.prototype).toBe(false);
      expect('deleteVersion' in CdcController.prototype).toBe(false);
    });

    it('refuse de cr\u00e9er une version pour un CDC introuvable', async () => {
      prisma.cdc.findUnique.mockResolvedValue(null);

      await expect(service.createVersion('unknown', { comment: 'test' }, 'u1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.cdc.update).not.toHaveBeenCalled();
      expect(prisma.cdcVersion.create).not.toHaveBeenCalled();
    });

    it('liste les versions par ordre d\u00e9croissant et identifie la version courante', async () => {
      prisma.cdc.findUnique.mockResolvedValue({ id: 'c1', currentVersionNumber: 2 });
      prisma.cdcVersion.findMany.mockResolvedValue([
        { id: 'v2', cdcId: 'c1', number: 2, authorId: 'u1', author, comment: 'MAJ', createdAt: new Date() },
        { id: 'v1', cdcId: 'c1', number: 1, authorId: 'u1', author, comment: 'Init', createdAt: new Date() },
      ]);

      const list = await service.listVersions('c1');

      expect(prisma.cdcVersion.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { cdcId: 'c1' },
          orderBy: { number: 'desc' },
        }),
      );
      expect(list.map((v) => ({ number: v.number, isCurrent: v.isCurrent }))).toEqual([
        { number: 2, isCurrent: true },
        { number: 1, isCurrent: false },
      ]);
    });

    it('refuse de lister les versions d\u2019un CDC introuvable', async () => {
      prisma.cdc.findUnique.mockResolvedValue(null);
      await expect(service.listVersions('unknown')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('retourne le d\u00e9tail d\u2019une version avec le mod\u00e8le de sections et l\u2019indicateur isCurrent', async () => {
      prisma.cdcVersion.findUnique.mockResolvedValue({
        id: 'v1',
        cdcId: 'c1',
        number: 1,
        sections: { contexte: 'Ancien contexte' },
        authorId: 'u1',
        author,
        comment: 'Init',
        createdAt: new Date('2026-12-20T10:00:00.000Z'),
        cdc: { title: 'CDC Projet', currentVersionNumber: 2 },
      });

      const detail = await service.findVersion('v1');

      expect(detail.cdcTitle).toBe('CDC Projet');
      expect(detail.isCurrent).toBe(false);
      expect(detail.sections).toEqual({ contexte: 'Ancien contexte' });
      expect(detail.template).toEqual(CDC_SECTIONS);
    });

    it('l\u00e8ve NotFoundException si la version est introuvable', async () => {
      prisma.cdcVersion.findUnique.mockResolvedValue(null);
      await expect(service.findVersion('missing')).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});