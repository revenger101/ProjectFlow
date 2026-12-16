import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ClientStatus } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactsService } from './contacts.service';

describe('ContactsService (US-033)', () => {
  let service: ContactsService;
  const txMock = {
    clientContact: {
      count: vi.fn(),
      updateMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findFirst: vi.fn(),
    },
  };

  const prismaMock = {
    client: {
      findUnique: vi.fn(),
    },
    clientContact: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    $transaction: vi.fn((cb: (tx: typeof txMock) => unknown) => cb(txMock)),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ContactsService(prismaMock as never);
  });

  it('throws NotFoundException when client does not exist', async () => {
    prismaMock.client.findUnique.mockResolvedValue(null);

    await expect(service.findAllByClient('missing-id')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('blocks creation when client is ARCHIVED', async () => {
    prismaMock.client.findUnique.mockResolvedValue({
      id: 'c1',
      status: ClientStatus.ARCHIVED,
    });

    await expect(
      service.create('c1', {
        firstName: 'Sami',
        lastName: 'Trabelsi',
        email: 'sami@test.tn',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('automatically marks first contact as primary', async () => {
    prismaMock.client.findUnique.mockResolvedValue({
      id: 'c1',
      status: ClientStatus.ACTIVE,
    });
    txMock.clientContact.count.mockResolvedValue(0);
    txMock.clientContact.create.mockResolvedValue({
      id: 'ct1',
      clientId: 'c1',
      firstName: 'Sami',
      lastName: 'Trabelsi',
      email: 'sami@test.tn',
      isPrimary: true,
    });

    const result = await service.create('c1', {
      firstName: 'Sami',
      lastName: 'Trabelsi',
      email: 'sami@test.tn',
    });

    expect(txMock.clientContact.updateMany).toHaveBeenCalledWith({
      where: { clientId: 'c1', isPrimary: true },
      data: { isPrimary: false },
    });
    expect(result.isPrimary).toBe(true);
  });

  it('promotes next oldest contact when primary contact is deleted', async () => {
    prismaMock.client.findUnique.mockResolvedValue({
      id: 'c1',
      status: ClientStatus.ACTIVE,
    });
    prismaMock.clientContact.findFirst.mockResolvedValue({
      id: 'ct1',
      isPrimary: true,
    });
    txMock.clientContact.findFirst.mockResolvedValue({ id: 'ct2' });

    await service.remove('c1', 'ct1');

    expect(txMock.clientContact.delete).toHaveBeenCalledWith({
      where: { id: 'ct1' },
    });
    expect(txMock.clientContact.update).toHaveBeenCalledWith({
      where: { id: 'ct2' },
      data: { isPrimary: true },
    });
  });
});
