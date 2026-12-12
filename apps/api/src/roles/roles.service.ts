import { Injectable } from '@nestjs/common';
import { ROLE_CODES } from '@projectflow/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { RoleResponseDto } from './dto/role-response.dto.js';

@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  /** The roles in display order (ROLE_CODES), from the most to the least privileged. */
  async findAll(): Promise<RoleResponseDto[]> {
    const roles = await this.prisma.role.findMany({
      select: { id: true, code: true, label: true },
    });
    return roles.sort((a, b) => ROLE_CODES.indexOf(a.code) - ROLE_CODES.indexOf(b.code));
  }
}
