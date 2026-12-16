import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { RoleCode } from '@projectflow/shared';
import { PrismaService } from '../prisma/prisma.service';
import { QueryProjectsDto } from './dto/query-projects.dto';

export interface AuthenticatedProjectUser {
  id: string;
  role: RoleCode;
}

const PROJECT_LIST_SELECT = {
  id: true,
  name: true,
  status: true,
  priority: true,
  startDate: true,
  deadline: true,
  budget: true,
  technologies: true,
  updatedAt: true,
  client: {
    select: {
      id: true,
      name: true,
      status: true,
    },
  },
  teamLead: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
    },
  },
  _count: {
    select: {
      members: true,
    },
  },
} satisfies Prisma.ProjectSelect;

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryProjectsDto, currentUser: AuthenticatedProjectUser) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const skip = (page - 1) * limit;
    const sortBy = query.sortBy ?? 'updatedAt';
    const sortOrder = query.sortOrder ?? 'desc';

    const canViewAllProjects =
      currentUser.role === RoleCode.SUPER_ADMIN ||
      currentUser.role === RoleCode.TEAM_LEAD;

    const andConditions: Prisma.ProjectWhereInput[] = [];

    if (query.status) {
      andConditions.push({ status: query.status });
    }
    if (query.priority) {
      andConditions.push({ priority: query.priority });
    }
    if (query.clientId) {
      andConditions.push({ clientId: query.clientId });
    }
    if (query.search) {
      andConditions.push({
        OR: [
          { name: { contains: query.search, mode: 'insensitive' } },
          { client: { name: { contains: query.search, mode: 'insensitive' } } },
        ],
      });
    }
    if (!canViewAllProjects) {
      andConditions.push({
        OR: [
          { teamLeadId: currentUser.id },
          { members: { some: { userId: currentUser.id } } },
        ],
      });
    }

    const where: Prisma.ProjectWhereInput =
      andConditions.length > 0 ? { AND: andConditions } : {};

    const [items, total] = await this.prisma.$transaction([
      this.prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ [sortBy]: sortOrder }, { id: 'asc' }],
        select: PROJECT_LIST_SELECT,
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      data: items.map((item) => ({
        ...item,
        budget: item.budget !== null ? Number(item.budget) : null,
      })),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }
}
