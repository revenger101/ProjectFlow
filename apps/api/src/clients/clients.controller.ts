import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ClientsService } from './clients.service.js';
import { ClientResponseDto } from './dto/client-response.dto.js';
import { CreateClientDto } from './dto/create-client.dto.js';
import { QueryClientsDto } from './dto/query-clients.dto.js';
import { PERMISSIONS } from '@projectflow/shared';
import { Roles } from '../common/decorators/roles.decorator.js';

@ApiTags('clients')
@ApiBearerAuth()
@Roles(...PERMISSIONS['clients:manage'])
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get()
  @ApiOperation({ summary: 'Lister les clients (filtrable par statut)' })
  @ApiOkResponse({ type: [ClientResponseDto] })
  findAll(@Query() query: QueryClientsDto): Promise<ClientResponseDto[]> {
    return this.clientsService.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Créer un client (champs du §4.2)' })
  @ApiCreatedResponse({ type: ClientResponseDto })
  create(@Body() dto: CreateClientDto): Promise<ClientResponseDto> {
    return this.clientsService.create(dto);
  }
}
