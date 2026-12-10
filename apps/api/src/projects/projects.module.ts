import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ProjectsController } from './projects.controller.js';

/**
 * ProjectsModule – US-101 Statut du projet (T-018).
 * Owners (Sprint 1):
 *   - Mohamed – T-017 (US-100 Création d'un projet)
 *   - Salmen – T-018 (US-101 Statut du projet)
 *   - Bechir – T-019 (US-102 Liste des projets)
 * See README.md in this folder.
 *
 * Pending T-017: the Project model does not exist yet in project.prisma.
 * The controller stubs throw until Mohamed merges the base model.
 */
@Module({
  imports: [PrismaModule],
  controllers: [ProjectsController],
})
export class ProjectsModule {}
