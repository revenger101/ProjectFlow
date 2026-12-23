import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { ProjectDto, ProjectStatus } from '@projectflow/shared';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { ProjectResponseDto } from './dto/project-response.dto.js';
import { ProjectStatusHistoryDto } from './dto/project-status-history.dto.js';
import { UpdateProjectStatusDto } from './dto/update-project-status.dto.js';

const PROJECT_INCLUDE = {
  client: { select: { id: true, name: true, status: true } },
  teamLead: { select: { id: true, firstName: true, lastName: true, email: true } },
  members: {
    orderBy: { joinedAt: 'asc' as const },
    select: {
      userId: true,
      joinedAt: true,
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
  },
} satisfies Prisma.ProjectInclude;

type ProjectWithRelations = Prisma.ProjectGetPayload<{ include: typeof PROJECT_INCLUDE }>;

const PROJECT_NOT_FOUND = 'Projet introuvable';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProjectDto): Promise<ProjectResponseDto> {
    this.validateDates(dto.startDate, dto.deadline);

    const client = await this.prisma.client.findUnique({
      where: { id: dto.clientId },
      select: { id: true, status: true },
    });
    if (!client) {
      throw new BadRequestException('Client introuvable');
    }
    if (client.status !== 'ACTIF') {
      throw new BadRequestException(
        'Le client sélectionné doit être actif (les clients archivés ou inactifs ne sont pas autorisés)',
      );
    }

    const teamLead = await this.prisma.user.findUnique({
      where: { id: dto.teamLeadId },
      select: { id: true, isActive: true, role: { select: { code: true } } },
    });
    if (!teamLead) {
      throw new BadRequestException('Team Lead introuvable');
    }
    if (!teamLead.isActive) {
      throw new BadRequestException('Le Team Lead sélectionné est désactivé');
    }
    if (teamLead.role.code !== 'TEAM_LEAD') {
      throw new BadRequestException("L'utilisateur sélectionné doit avoir le rôle Team Lead");
    }

    const uniqueMemberIds = [...new Set(dto.memberIds ?? [])];
    if (uniqueMemberIds.length > 0) {
      const members = await this.prisma.user.findMany({
        where: { id: { in: uniqueMemberIds }, isActive: true },
        select: { id: true },
      });
      if (members.length !== uniqueMemberIds.length) {
        throw new BadRequestException(
          'Un ou plusieurs membres sélectionnés sont introuvables ou désactivés',
        );
      }
    }

    const project = await this.prisma.project.create({
      data: {
        name: dto.name,
        clientId: dto.clientId,
        teamLeadId: dto.teamLeadId,
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.objectives !== undefined && { objectives: dto.objectives }),
        ...(dto.startDate !== undefined && { startDate: new Date(dto.startDate) }),
        ...(dto.deadline !== undefined && { deadline: new Date(dto.deadline) }),
        ...(dto.budget !== undefined && { budget: dto.budget }),
        ...(dto.priority !== undefined && { priority: dto.priority }),
        status: dto.status ?? 'PROPOSITION',
        technologies: dto.technologies ?? [],
        ...(dto.gitUrl !== undefined && { gitUrl: dto.gitUrl }),
        ...(uniqueMemberIds.length > 0 && {
          members: {
            create: uniqueMemberIds.map((userId) => ({ userId })),
          },
        }),
      },
      include: PROJECT_INCLUDE,
    });

    return this.toResponseDto(project);
  }

  async findOne(id: string): Promise<ProjectResponseDto> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: PROJECT_INCLUDE,
    });
    if (!project) {
      throw new NotFoundException(PROJECT_NOT_FOUND);
    }
    return this.toResponseDto(project);
  }

  async changeStatus(
    id: string,
    dto: UpdateProjectStatusDto,
    userId: string,
  ): Promise<{ id: string; status: ProjectStatus }> {
    return this.prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({
        where: { id },
        select: { id: true, status: true },
      });
      if (!project) {
        throw new NotFoundException(PROJECT_NOT_FOUND);
      }
      if (project.status === 'TERMINE' || project.status === 'ANNULE') {
        throw new BadRequestException(
          'Impossible de modifier le statut d’un projet terminé ou annulé',
        );
      }

      await tx.project.update({
        where: { id },
        data: { status: dto.status },
      });

      await tx.projectStatusHistory.create({
        data: {
          projectId: id,
          previousStatus: project.status,
          newStatus: dto.status,
          ...(dto.comment !== undefined && { comment: dto.comment }),
          userId,
        },
      });

      return { id, status: dto.status };
    });
  }

  async getStatusHistory(id: string): Promise<ProjectStatusHistoryDto[]> {
    const project = await this.prisma.project.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!project) {
      throw new NotFoundException(PROJECT_NOT_FOUND);
    }

    const rows = await this.prisma.projectStatusHistory.findMany({
      where: { projectId: id },
      orderBy: { createdAt: 'asc' },
    });

    return rows.map((row) => ({
      id: row.id,
      projectId: row.projectId,
      previousStatus: row.previousStatus,
      newStatus: row.newStatus,
      ...(row.comment !== null && { comment: row.comment }),
      userId: row.userId,
      createdAt: row.createdAt,
    }));
  }

  private validateDates(startDate?: string, deadline?: string): void {
    if (!startDate || !deadline) return;
    const start = new Date(startDate);
    const end = new Date(deadline);
    if (end.getTime() <= start.getTime()) {
      throw new BadRequestException('La deadline doit être postérieure à la date de début');
    }
  }

  private toResponseDto(project: ProjectWithRelations): ProjectDto {
    return {
      id: project.id,
      name: project.name,
      clientId: project.clientId,
      client: project.client,
      teamLeadId: project.teamLeadId,
      teamLead: project.teamLead,
      description: project.description,
      objectives: project.objectives,
      startDate: project.startDate ? project.startDate.toISOString() : null,
      deadline: project.deadline ? project.deadline.toISOString() : null,
      budget: project.budget !== null ? Number(project.budget) : null,
      priority: project.priority,
      status: project.status,
      technologies: project.technologies,
      gitUrl: project.gitUrl,
      members: project.members.map((member) => ({
        userId: member.userId,
        joinedAt: member.joinedAt.toISOString(),
        user: member.user,
      })),
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    };
  }
}
