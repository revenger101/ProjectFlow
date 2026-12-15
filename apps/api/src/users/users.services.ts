import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, Role } from '../generated/prisma/client.js';
import { QueryUsersDto } from './dto/query-users.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import bcrypt from 'bcrypt';


// passwordHash n'est jamais sélectionné : il ne sort donc jamais de l'API.
const USER_SELECT = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  avatarUrl: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  role: { select: { id: true, code: true, label: true } },
} satisfies Prisma.UserSelect;

const BCRYPT_ROUNDS = 12;
const EMAIL_TAKEN = 'Un utilisateur avec cet email existe déjà';
const NOT_FOUND = 'Utilisateur introuvable';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { id: true },
    });
    if (existing) throw new ConflictException(EMAIL_TAKEN);

    await this.assertRoleExists(dto.roleId);

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    try {
      return await this.prisma.user.create({
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
          email: dto.email,
          passwordHash,
          roleId: dto.roleId,
        },
        select: USER_SELECT,
      });
    } catch (e) {
      // Course entre deux créations simultanées avec le même email
      if (this.isPrismaError(e, 'P2002')) throw new ConflictException(EMAIL_TAKEN);
      throw e;
    }
  }

  async findAll(query: QueryUsersDto) {
    const { page = 1, limit = 10, search, role, status } = query;

    const where: Prisma.UserWhereInput = {
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(role && { role: { is: { code: role as Role['code'] } } }),
      ...(status && { isActive: status === 'active' }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        select: USER_SELECT,
        orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: USER_SELECT,
    });
    if (!user) throw new NotFoundException(NOT_FOUND);
    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    const current = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, roleId: true },
    });
    if (!current) throw new NotFoundException(NOT_FOUND);

    const roleChanged = !!dto.roleId && dto.roleId !== current.roleId;
    if (roleChanged) await this.assertRoleExists(dto.roleId!);

    try {
      return await this.prisma.user.update({
        where: { id },
        data: {
          ...dto,
          ...(roleChanged && { tokenVersion: { increment: 1 } }),
        },
        select: USER_SELECT,
      });
    } catch (e) {
      if (this.isPrismaError(e, 'P2002')) throw new ConflictException(EMAIL_TAKEN);
      throw e;
    }
  }

  /** Désactive le compte et coupe les sessions ouvertes, en un seul update. */
  async deactivate(id: string) {
    return this.setActive(id, false);
  }

  async activate(id: string) {
    return this.setActive(id, true);
  }

  private async setActive(id: string, isActive: boolean) {
    try {
      return await this.prisma.user.update({
        where: { id },
        data: {
          isActive,
          // Désactivation : tokenVersion + 1 => les jetons déjà émis sont rejetés.
          ...(!isActive && { tokenVersion: { increment: 1 } }),
        },
        select: USER_SELECT,
      });
    } catch (e) {
      if (this.isPrismaError(e, 'P2025')) throw new NotFoundException(NOT_FOUND);
      throw e;
    }
  }

  private async assertRoleExists(roleId: string) {
    const role = await this.prisma.role.findUnique({
      where: { id: roleId },
      select: { id: true },
    });
    if (!role) throw new BadRequestException('Rôle invalide');
  }

  private isPrismaError(e: unknown, code: string) {
    return e instanceof Prisma.PrismaClientKnownRequestError && e.code === code;
  }
}
