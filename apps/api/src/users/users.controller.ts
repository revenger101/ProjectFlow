import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UsersService } from './users.services.js';
import { QueryUsersDto } from './dto/query-users.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PERMISSIONS } from '@projectflow/shared';
import { Roles } from '../common/decorators/roles.decorator.js';
// TODO (T-013, Rami) : ajouter @Roles(RoleCode.SUPER_ADMIN) sur toute la classe
// dès que RolesGuard est fusionné dans develop.
@ApiTags('users')
@ApiBearerAuth()
@Roles(...PERMISSIONS['users:manage'])
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un utilisateur (rôle obligatoire)' })
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lister les utilisateurs (pagination, recherche, filtres)' })
  findAll(@Query() query: QueryUsersDto) {
    return this.users.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.users.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto) {
    return this.users.update(id, dto);
  }

  @Patch(':id/deactivate')
  @ApiOperation({ summary: 'Désactiver un utilisateur et couper ses sessions' })
  deactivate(@Param('id', ParseUUIDPipe) id: string) {
    return this.users.deactivate(id);
  }

  @Patch(':id/activate')
  @ApiOperation({ summary: 'Réactiver un utilisateur' })
  activate(@Param('id', ParseUUIDPipe) id: string) {
    return this.users.activate(id);
  }
}
