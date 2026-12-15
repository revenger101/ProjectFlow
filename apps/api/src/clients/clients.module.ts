import { Module } from '@nestjs/common';
import { ClientsController } from './clients.controller.js';
import { ClientsService } from './clients.service.js';

/**
 * ClientsModule – Sprint 1:
 *   - Fatma  – T-014 (US-030 Création d'un client): POST /clients
 *   - Fares  – T-015 (US-031 Modification et archivage): PATCH /clients/:id, GET /clients
 * See README.md in this folder.
 */
@Module({
  controllers: [ClientsController],
  providers: [ClientsService],
  exports: [ClientsService],
})
export class ClientsModule {}
