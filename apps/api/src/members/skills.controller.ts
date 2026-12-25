import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@projectflow/shared';
import { Roles } from '../common/decorators/roles.decorator.js';

import { SkillsService } from './skills.service.js';
import { CreateSkillDto } from './dto/create-skill.dto.js';
import { UpdateSkillDto } from './dto/update-skill.dto.js';

/** CRUD des compétences (T-033). Réservé au Super Admin et au Team Lead. */
@ApiTags('skills')
@ApiBearerAuth()
@Roles(...PERMISSIONS['skills:manage'])
@Controller('skills')
export class SkillsController {
  constructor(private readonly skills: SkillsService) {}

  @Get()
  @ApiOperation({ summary: 'Lister les compétences' })
  findAll() {
    return this.skills.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Créer une compétence' })
  create(@Body() dto: CreateSkillDto) {
    return this.skills.create(dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.skills.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateSkillDto) {
    return this.skills.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Supprimer une compétence (refusé si elle est utilisée)' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.skills.remove(id);
  }
}
