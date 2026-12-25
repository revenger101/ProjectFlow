import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CdcService } from './cdc.service.js';
import { CreateCdcVersionDto } from './dto/create-cdc-version.dto.js';
import { CreateCdcDto } from './dto/create-cdc.dto.js';
import { SaveSectionDto } from './dto/save-section.dto.js';

// Only the Super Admin and the Team Lead create and edit a CDC (permission cdc:edit).
// Every other logged-in role can read.
@ApiTags('cdc')
@ApiBearerAuth()
@Controller()
export class CdcController {
  constructor(private readonly cdc: CdcService) {}

  @Roles('SUPER_ADMIN', 'TEAM_LEAD')
  @Post('projects/:projectId/cdc')
  @ApiOperation({ summary: 'Cr\u00e9er un CDC avec les sections vides' })
  create(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateCdcDto,
    @Req() req: { user: { id: string } },
  ) {
    return this.cdc.create(projectId, dto, req.user.id);
  }

  @Get('projects/:projectId/cdc')
  @ApiOperation({ summary: "Lire le CDC d'un projet" })
  findByProject(@Param('projectId', ParseUUIDPipe) projectId: string) {
    return this.cdc.findByProject(projectId);
  }

  @Get('cdc/versions/:versionId')
  @ApiOperation({ summary: 'Consulter une version du CDC en lecture seule' })
  @ApiOkResponse({ description: 'Détail complet de la version figée' })
  findVersion(@Param('versionId', ParseUUIDPipe) versionId: string) {
    return this.cdc.findVersion(versionId);
  }

  @Get('cdc/:id')
  @ApiOperation({ summary: 'Lire un CDC (brouillon et mod\u00e8le de sections)' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.cdc.findOne(id);
  }

  @Roles('SUPER_ADMIN', 'TEAM_LEAD')
  @Patch('cdc/:id/sections/:key')
  @ApiOperation({ summary: 'Enregistrer une section du brouillon (sans cr\u00e9er de version)' })
  saveSection(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('key') key: string,
    @Body() dto: SaveSectionDto,
  ) {
    return this.cdc.saveSection(id, key, dto.content);
  }

  @Roles('SUPER_ADMIN', 'TEAM_LEAD')
  @Post('cdc/:id/versions')
  @ApiOperation({ summary: 'Figer le brouillon actuel dans une nouvelle version du CDC' })
  @ApiCreatedResponse({ description: 'Nouvelle version créée avec numéro automatique' })
  createVersion(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateCdcVersionDto,
    @Req() req: { user: { id: string } },
  ) {
    return this.cdc.createVersion(id, dto, req.user.id);
  }

  @Get('cdc/:id/versions')
  @ApiOperation({ summary: "Lister l'historique des versions d'un CDC" })
  @ApiOkResponse({ description: 'Versions triées de la plus récente à la plus ancienne' })
  listVersions(@Param('id', ParseUUIDPipe) id: string) {
    return this.cdc.listVersions(id);
  }
}