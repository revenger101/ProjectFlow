import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { ProjectStatus } from '@projectflow/shared';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { ProjectResponseDto } from './dto/project-response.dto.js';
import { ProjectStatusHistoryDto } from './dto/project-status-history.dto.js';
import { UpdateProjectStatusDto } from './dto/update-project-status.dto.js';
import { ProjectsService } from './projects.service.js';

/**
 * ProjectsController – US-100 Création d'un projet (T-017) & US-101 Statut du projet (T-018).
 */
@ApiTags('projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @Roles('SUPER_ADMIN', 'TEAM_LEAD')
  @ApiOperation({
    summary: 'Créer un projet associé à un client actif (champs du §11.2)',
    description:
      'Autorisé aux rôles Super Admin et Team Lead. Le statut par défaut est PROPOSITION (§11.3).',
  })
  @ApiCreatedResponse({ type: ProjectResponseDto })
  create(@Body() dto: CreateProjectDto): Promise<ProjectResponseDto> {
    return this.projectsService.create(dto);
  }

  @Get(':id')
  @Roles(
    'SUPER_ADMIN',
    'TEAM_LEAD',
    'PROJECT_MANAGER',
    'DEVELOPER',
    'DESIGNER',
    'QA',
    'CLIENT',
  )
  @ApiOperation({ summary: 'Récupérer un projet par son identifiant' })
  @ApiParam({ name: 'id', type: String, description: 'Identifiant du projet' })
  @ApiOkResponse({ type: ProjectResponseDto })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<ProjectResponseDto> {
    return this.projectsService.findOne(id);
  }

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
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProjectStatusDto,
    @Req() req: { user: { id: string } },
  ): Promise<{ id: string; status: ProjectStatus }> {
    return this.projectsService.changeStatus(id, dto, req.user.id);
  }

  @Get(':id/status-history')
  @Roles('SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER')
  @ApiOperation({
    summary: "Historique des changements de statut d'un projet",
    description: "Retourne l'historique chronologique des changements de statut.",
  })
  @ApiParam({ name: 'id', type: String, description: 'Identifiant du projet' })
  @ApiOkResponse({
    type: [ProjectStatusHistoryDto],
    description: 'Liste des changements de statut, du plus ancien au plus récent',
  })
  getStatusHistory(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ProjectStatusHistoryDto[]> {
    return this.projectsService.getStatusHistory(id);
  }
}
