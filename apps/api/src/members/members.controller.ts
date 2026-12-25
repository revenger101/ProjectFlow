import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@projectflow/shared';
import { Roles } from '../common/decorators/roles.decorator.js';

import { MembersService } from './members.service.js';
import { QueryMembersDto } from './dto/query-members.dto.js';
import { UpdateMemberProfileDto } from './dto/update-member-profile.dto.js';

/** US-090 – Profil et compétences (T-033). Réservé au Super Admin et au Team Lead. */
@ApiTags('members')
@ApiBearerAuth()
@Roles(...PERMISSIONS['members:manage'])
@Controller('members')
export class MembersController {
  constructor(private readonly members: MembersService) {}

  @Get()
  @ApiOperation({ summary: 'Lister les membres avec compétences et disponibilité (filtre par compétence)' })
  findAll(@Query() query: QueryMembersDto) {
    return this.members.findAll(query);
  }

  @Get(':id/profile')
  @ApiOperation({ summary: "Profil d'un membre (profil vide s'il n'est pas encore rempli)" })
  getProfile(@Param('id', ParseUUIDPipe) id: string) {
    return this.members.getProfile(id);
  }

  @Patch(':id/profile')
  @ApiOperation({
    summary: "Modifier le profil d'un membre : pôle, heures, présentation et compétences (niveau de 1 à 4)",
  })
  updateProfile(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateMemberProfileDto) {
    return this.members.updateProfile(id, dto);
  }
}
