import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ClientsService } from './clients.service.js';
import { ClientResponseDto } from './dto/client-response.dto.js';
import { CreateClientDto } from './dto/create-client.dto.js';

// TODO (T-013, Rami) : ajouter @Roles(...) sur la classe dès que RolesGuard et permissions.ts
// sont fusionnés dans develop (US-022).
@ApiTags('clients')
@ApiBearerAuth()
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un client (champs du §4.2)' })
  @ApiCreatedResponse({ type: ClientResponseDto })
  create(@Body() dto: CreateClientDto): Promise<ClientResponseDto> {
    return this.clientsService.create(dto);
  }
}
