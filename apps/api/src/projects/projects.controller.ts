import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { RoleCode } from '@projectflow/shared';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { QueryProjectsDto } from './dto/query-projects.dto';
import {
  AuthenticatedProjectUser,
  ProjectsService,
} from './projects.service';

@ApiTags('Projects')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  @Roles(
    RoleCode.SUPER_ADMIN,
    RoleCode.TEAM_LEAD,
    RoleCode.PROJECT_MANAGER,
    RoleCode.DEVELOPER,
    RoleCode.DESIGNER,
    RoleCode.QA,
  )
  @ApiOperation({
    summary: 'Lister les projets accessibles avec filtres, tri et pagination (US-102)',
  })
  @ApiResponse({ status: 200, description: 'Liste paginée des projets' })
  findAll(
    @Query() query: QueryProjectsDto,
    @CurrentUser() user: AuthenticatedProjectUser,
  ) {
    return this.projectsService.findAll(query, user);
  }
}
