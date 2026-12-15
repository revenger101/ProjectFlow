import { Module } from '@nestjs/common';
import { UsersService } from './users.services.js';
import { UsersController } from './users.controller.js';

/**
 * UsersModule – empty in Sprint 0, registered in AppModule to avoid merge conflicts.
 * Owners (Sprint 1):
 *   - Meriem – T-011 (US-020 Gestion des utilisateurs)
 *   - Yassine – T-010 (US-013 Profil)
 * See README.md in this folder.
 */
@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
