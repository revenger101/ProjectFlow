import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RoleResponseDto } from './dto/role-response.dto.js';
import { RolesService } from './roles.service.js';
import { PERMISSIONS } from '@projectflow/shared';
import { Roles } from '../common/decorators/roles.decorator.js';
@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Roles(...PERMISSIONS['users:manage'])
  @Get()
  @ApiOperation({ summary: 'Liste des rôles de la plateforme' })
  @ApiOkResponse({ type: RoleResponseDto, isArray: true })
  findAll(): Promise<RoleResponseDto[]> {
    return this.rolesService.findAll();
  }
}
