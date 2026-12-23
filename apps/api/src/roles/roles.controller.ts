import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RoleResponseDto } from './dto/role-response.dto.js';
import { RolesService } from './roles.service.js';

@ApiTags('roles')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  // Any signed-in user: the list feeds the role selection and the badges.
  // Protected by JwtAuthGuard once it is global (T-008, Louay); add @Roles(...) per the matrix (T-013, Rami).
  @Get()
  @ApiOperation({ summary: 'Liste des rôles de la plateforme' })
  @ApiOkResponse({ type: RoleResponseDto, isArray: true })
  findAll(): Promise<RoleResponseDto[]> {
    return this.rolesService.findAll();
  }
}
