import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
} from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ProjectStatus } from '@projectflow/shared';
import { PrismaService } from '../prisma/prisma.service.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { UpdateProjectStatusDto } from './dto/update-project-status.dto.js';
import { ProjectStatusHistoryDto } from './dto/project-status-history.dto.js';

/**
 * ProjectsController – US-101 Statut du projet (T-018).
 *
 * STUB pending T-017 (Mohamed): the Project model does not exist yet in
 * project.prisma, so Prisma calls cannot be written. Replace the throw
 * statements with a real Prisma transaction once T-017 is merged:
 *   PATCH  -> read project, update Project.status, create ProjectStatusHistory
 *   GET    -> read ProjectStatusHistory rows for the project, ordered by createdAt
 */
@ApiTags('projects')
@Controller('projects')
export class ProjectsController {
  constructor(private readonly prisma: PrismaService) {}

  @Patch(':id/status')
  @Roles('SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER')
  @ApiOperation({
    summary: "Change le statut d'un projet",
    description:
      'Autorisé aux rôles Super Admin, Team Lead et Project Manager. ' +
      'Commentaire facultatif. TERMINE et ANNULE sont des statuts finaux.',
  })
  @ApiParam({ name: 'id', type: String, description: 'Identifiant du projet' })
  @ApiOkResponse({ description: '{ id, status } du projet mis à jour' })
  changeStatus(
    @Param('id') _id: string,
    @Body() _dto: UpdateProjectStatusDto,
  ): Promise<{ id: string; status: ProjectStatus }> {
    // TODO(T-017): Mohamed must add the Project model to project.prisma first.
    // Then replace this stub with a Prisma transaction:
    //   1. read project + current status
    //   2. update Project.status = dto.status
    //   3. create ProjectStatusHistory row
    //   4. return { id, status: dto.status }
    throw new NotFoundException(
      'Project model not yet available (T-017 pending) – Prisma transaction not implemented',
    );
  }

  @Get(':id/status-history')
  @Roles('SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER')
  @ApiOperation({
    summary: "Historique des changements de statut d'un projet",
    description: 'Retourne l\'historique chronologique des changements de statut.',
  })
  @ApiParam({ name: 'id', type: String, description: 'Identifiant du projet' })
  @ApiOkResponse({
    type: [ProjectStatusHistoryDto],
    description: 'Liste des changements de statut, du plus ancien au plus récent',
  })
  getStatusHistory(
    @Param('id') _id: string,
  ): Promise<ProjectStatusHistoryDto[]> {
    // TODO(T-017): Mohamed must add the Project model to project.prisma first.
    // Then replace this stub with a Prisma query:
    //   SELECT * FROM ProjectStatusHistory WHERE projectId = id
    //   ORDER BY createdAt ASC
    throw new NotFoundException(
      'Project model not yet available (T-017 pending) – Prisma query not implemented',
    );
  }
}
