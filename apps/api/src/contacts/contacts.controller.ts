import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { RoleCode } from '@projectflow/shared';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ContactsService } from './contacts.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';

@ApiTags('Client Contacts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('clients/:clientId/contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Get()
  @Roles(
    RoleCode.SUPER_ADMIN,
    RoleCode.TEAM_LEAD,
    RoleCode.PROJECT_MANAGER,
  )
  @ApiOperation({ summary: 'Lister les contacts d’un client (US-033)' })
  @ApiResponse({ status: 200, description: 'Liste des contacts du client' })
  @ApiResponse({ status: 404, description: 'Client introuvable' })
  findAll(@Param('clientId', ParseUUIDPipe) clientId: string) {
    return this.contactsService.findAllByClient(clientId);
  }

  @Post()
  @Roles(RoleCode.SUPER_ADMIN, RoleCode.TEAM_LEAD)
  @ApiOperation({ summary: 'Ajouter un contact à un client actif (US-033)' })
  @ApiResponse({ status: 201, description: 'Contact créé' })
  @ApiResponse({ status: 400, description: 'Client archivé ou données invalides' })
  @ApiResponse({ status: 409, description: 'Email déjà enregistré pour ce client' })
  create(
    @Param('clientId', ParseUUIDPipe) clientId: string,
    @Body() dto: CreateContactDto,
  ) {
    return this.contactsService.create(clientId, dto);
  }

  @Patch(':contactId')
  @Roles(RoleCode.SUPER_ADMIN, RoleCode.TEAM_LEAD)
  @ApiOperation({ summary: 'Modifier un contact d’un client actif (US-033)' })
  @ApiResponse({ status: 200, description: 'Contact mis à jour' })
  update(
    @Param('clientId', ParseUUIDPipe) clientId: string,
    @Param('contactId', ParseUUIDPipe) contactId: string,
    @Body() dto: UpdateContactDto,
  ) {
    return this.contactsService.update(clientId, contactId, dto);
  }

  @Delete(':contactId')
  @HttpCode(HttpStatus.OK)
  @Roles(RoleCode.SUPER_ADMIN, RoleCode.TEAM_LEAD)
  @ApiOperation({ summary: 'Supprimer un contact d’un client actif (US-033)' })
  @ApiResponse({ status: 200, description: 'Contact supprimé' })
  remove(
    @Param('clientId', ParseUUIDPipe) clientId: string,
    @Param('contactId', ParseUUIDPipe) contactId: string,
  ) {
    return this.contactsService.remove(clientId, contactId);
  }
}
