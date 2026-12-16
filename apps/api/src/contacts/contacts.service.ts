import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ClientStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';

const CONTACT_SELECT = {
  id: true,
  clientId: true,
  firstName: true,
  lastName: true,
  jobTitle: true,
  email: true,
  phone: true,
  isPrimary: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ClientContactSelect;

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureClientAccessible(clientId: string, requireActive = false) {
    const client = await this.prisma.client.findUnique({
      where: { id: clientId },
      select: { id: true, status: true },
    });

    if (!client) {
      throw new NotFoundException('Client introuvable');
    }

    if (requireActive && client.status === ClientStatus.ARCHIVED) {
      throw new BadRequestException(
        'Impossible de modifier les contacts d’un client archivé',
      );
    }

    return client;
  }

  async findAllByClient(clientId: string) {
    await this.ensureClientAccessible(clientId, false);

    return this.prisma.clientContact.findMany({
      where: { clientId },
      select: CONTACT_SELECT,
      orderBy: [{ isPrimary: 'desc' }, { lastName: 'asc' }, { firstName: 'asc' }],
    });
  }

  async create(clientId: string, dto: CreateContactDto) {
    await this.ensureClientAccessible(clientId, true);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const existingCount = await tx.clientContact.count({
          where: { clientId },
        });

        const shouldBePrimary = dto.isPrimary ?? existingCount === 0;

        if (shouldBePrimary) {
          await tx.clientContact.updateMany({
            where: { clientId, isPrimary: true },
            data: { isPrimary: false },
          });
        }

        return tx.clientContact.create({
          data: {
            clientId,
            firstName: dto.firstName,
            lastName: dto.lastName,
            jobTitle: dto.jobTitle ?? null,
            email: dto.email,
            phone: dto.phone ?? null,
            isPrimary: shouldBePrimary,
          },
          select: CONTACT_SELECT,
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Un contact avec cette adresse email existe déjà pour ce client',
        );
      }
      throw error;
    }
  }

  async update(clientId: string, contactId: string, dto: UpdateContactDto) {
    await this.ensureClientAccessible(clientId, true);

    const existing = await this.prisma.clientContact.findFirst({
      where: { id: contactId, clientId },
      select: { id: true, isPrimary: true },
    });

    if (!existing) {
      throw new NotFoundException('Contact introuvable pour ce client');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        if (dto.isPrimary === true) {
          await tx.clientContact.updateMany({
            where: { clientId, isPrimary: true, id: { not: contactId } },
            data: { isPrimary: false },
          });
        }

        return tx.clientContact.update({
          where: { id: contactId },
          data: {
            ...(dto.firstName !== undefined && { firstName: dto.firstName }),
            ...(dto.lastName !== undefined && { lastName: dto.lastName }),
            ...(dto.jobTitle !== undefined && { jobTitle: dto.jobTitle ?? null }),
            ...(dto.email !== undefined && { email: dto.email }),
            ...(dto.phone !== undefined && { phone: dto.phone ?? null }),
            ...(dto.isPrimary !== undefined && { isPrimary: dto.isPrimary }),
          },
          select: CONTACT_SELECT,
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Un contact avec cette adresse email existe déjà pour ce client',
        );
      }
      throw error;
    }
  }

  async remove(clientId: string, contactId: string) {
    await this.ensureClientAccessible(clientId, true);

    const existing = await this.prisma.clientContact.findFirst({
      where: { id: contactId, clientId },
      select: { id: true, isPrimary: true },
    });

    if (!existing) {
      throw new NotFoundException('Contact introuvable pour ce client');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.clientContact.delete({ where: { id: contactId } });

      if (existing.isPrimary) {
        const nextCandidate = await tx.clientContact.findFirst({
          where: { clientId },
          orderBy: { createdAt: 'asc' },
          select: { id: true },
        });

        if (nextCandidate) {
          await tx.clientContact.update({
            where: { id: nextCandidate.id },
            data: { isPrimary: true },
          });
        }
      }
    });

    return { deleted: true, id: contactId };
  }
}
