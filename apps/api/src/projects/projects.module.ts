import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';

/**
 * ProjectsModule – Sprint 1
 * Owners (Sprint 1):
 *   - Mohamed – T-017 (US-100 Création d'un projet)
 *   - Salmen – T-018 (US-101 Statut du projet)
 *   - Bechir – T-019 (US-102 Liste des projets)
 * See README.md in this folder.
 */
@Module({
  imports: [PrismaModule],
  controllers: [ProjectsController],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}
