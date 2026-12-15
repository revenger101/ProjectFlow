import { ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ClientsService } from './clients.service.js';
import { CreateClientDto } from './dto/create-client.dto.js';

const NOW = new Date('2026-12-15T10:00:00.000Z');

function storedClient(overrides: Record<string, unknown> = {}) {
  return {
    id: '7b0a3f0e-8c1d-4b8e-9f5a-2d7c1e4a9b30',
    name: 'Acme Tunisie',
    type: 'ENTREPRISE' as const,
    industry: null,
    legalForm: null,
    taxId: null,
    rne: null,
    email: 'contact@acme.tn',
    phone: null,
    website: null,
    address: null,
    city: null,
    postalCode: null,
    country: 'Tunisie',
    notes: null,
    status: 'ACTIF' as const,
    archivedAt: null,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

describe('ClientsService', () => {
  let service: ClientsService;
  const prisma = {
    client: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn() },
  };

  beforeEach(async () => {
    prisma.client.findMany.mockReset();
    prisma.client.findUnique.mockReset();
    prisma.client.create.mockReset();
    const moduleRef = await Test.createTestingModule({
      providers: [ClientsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(ClientsService);
  });

  it('lists clients filtered by status when provided', async () => {
    prisma.client.findMany.mockResolvedValue([storedClient()]);

    const result = await service.findAll({ status: 'ACTIF' });

    expect(prisma.client.findMany).toHaveBeenCalledWith({
      where: { status: 'ACTIF' },
      orderBy: { name: 'asc' },
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.status).toBe('ACTIF');
  });

  it('creates a client with only the required fields and returns the default values', async () => {
    prisma.client.create.mockResolvedValue(storedClient());
    const dto: CreateClientDto = { name: 'Acme Tunisie', email: 'contact@acme.tn' };

    const result = await service.create(dto);

    expect(prisma.client.create).toHaveBeenCalledWith({
      data: { name: 'Acme Tunisie', email: 'contact@acme.tn' },
    });
    expect(prisma.client.findUnique).not.toHaveBeenCalled();
    expect(result).toEqual({
      ...storedClient(),
      archivedAt: null,
      createdAt: NOW.toISOString(),
      updatedAt: NOW.toISOString(),
    });
  });

  it('passes every provided optional field to Prisma', async () => {
    prisma.client.findUnique.mockResolvedValue(null);
    prisma.client.create.mockResolvedValue(
      storedClient({ taxId: '1234567/A/M/000', industry: 'Technologie' }),
    );

    await service.create({
      name: 'Acme Tunisie',
      email: 'contact@acme.tn',
      type: 'ENTREPRISE',
      industry: 'Technologie',
      legalForm: 'SARL',
      taxId: '1234567/A/M/000',
      rne: '0123456X',
      phone: '+216 71 123 456',
      website: 'https://www.acme.tn',
      address: '12 rue du Lac Léman',
      city: 'Les Berges du Lac',
      postalCode: '1053',
      country: 'Tunisie',
      notes: 'Client satisfait',
    });

    expect(prisma.client.create).toHaveBeenCalledWith({
      data: {
        name: 'Acme Tunisie',
        email: 'contact@acme.tn',
        type: 'ENTREPRISE',
        industry: 'Technologie',
        legalForm: 'SARL',
        taxId: '1234567/A/M/000',
        rne: '0123456X',
        phone: '+216 71 123 456',
        website: 'https://www.acme.tn',
        address: '12 rue du Lac Léman',
        city: 'Les Berges du Lac',
        postalCode: '1053',
        country: 'Tunisie',
        notes: 'Client satisfait',
      },
    });
  });

  it('rejects a taxId already used by another client with 409', async () => {
    prisma.client.findUnique.mockResolvedValue({ id: 'other-id' });

    await expect(
      service.create({ name: 'Acme Tunisie', email: 'contact@acme.tn', taxId: '1234567/A/M/000' }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.client.create).not.toHaveBeenCalled();
  });

  it('rejects a taxId taken concurrently (P2002) with 409', async () => {
    prisma.client.findUnique.mockResolvedValue(null);
    prisma.client.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '7.10.1',
      }),
    );

    await expect(
      service.create({ name: 'Acme Tunisie', email: 'contact@acme.tn', taxId: '1234567/A/M/000' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('rethrows unexpected Prisma errors', async () => {
    prisma.client.create.mockRejectedValue(new Error('connection lost'));

    await expect(
      service.create({ name: 'Acme Tunisie', email: 'contact@acme.tn' }),
    ).rejects.toThrow('connection lost');
  });
});
