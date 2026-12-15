import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma, type Client as ClientEntity } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ClientResponseDto } from './dto/client-response.dto.js';
import { CreateClientDto } from './dto/create-client.dto.js';
import { QueryClientsDto } from './dto/query-clients.dto.js';

const TAX_ID_TAKEN = 'Un client avec ce matricule fiscal existe déjà';

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryClientsDto): Promise<ClientResponseDto[]> {
    const clients = await this.prisma.client.findMany({
      where: query.status ? { status: query.status } : undefined,
      orderBy: { name: 'asc' },
    });
    return clients.map((client) => this.toResponseDto(client));
  }

  async create(dto: CreateClientDto): Promise<ClientResponseDto> {
    if (dto.taxId) {
      const existing = await this.prisma.client.findUnique({
        where: { taxId: dto.taxId },
        select: { id: true },
      });
      if (existing) throw new ConflictException(TAX_ID_TAKEN);
    }

    try {
      const client = await this.prisma.client.create({
        data: {
          name: dto.name,
          email: dto.email,
          ...(dto.type !== undefined && { type: dto.type }),
          ...(dto.industry !== undefined && { industry: dto.industry }),
          ...(dto.legalForm !== undefined && { legalForm: dto.legalForm }),
          ...(dto.taxId !== undefined && { taxId: dto.taxId }),
          ...(dto.rne !== undefined && { rne: dto.rne }),
          ...(dto.phone !== undefined && { phone: dto.phone }),
          ...(dto.website !== undefined && { website: dto.website }),
          ...(dto.address !== undefined && { address: dto.address }),
          ...(dto.city !== undefined && { city: dto.city }),
          ...(dto.postalCode !== undefined && { postalCode: dto.postalCode }),
          ...(dto.country !== undefined && { country: dto.country }),
          ...(dto.notes !== undefined && { notes: dto.notes }),
        },
      });
      return this.toResponseDto(client);
    } catch (error) {
      // Course entre deux créations simultanées avec le même matricule fiscal
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException(TAX_ID_TAKEN);
      }
      throw error;
    }
  }

  private toResponseDto(client: ClientEntity): ClientResponseDto {
    return {
      id: client.id,
      name: client.name,
      type: client.type,
      industry: client.industry,
      legalForm: client.legalForm,
      taxId: client.taxId,
      rne: client.rne,
      email: client.email,
      phone: client.phone,
      website: client.website,
      address: client.address,
      city: client.city,
      postalCode: client.postalCode,
      country: client.country,
      notes: client.notes,
      status: client.status,
      archivedAt: client.archivedAt ? client.archivedAt.toISOString() : null,
      createdAt: client.createdAt.toISOString(),
      updatedAt: client.updatedAt.toISOString(),
    };
  }
}
