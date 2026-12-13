import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller.js';
import { ProfileService } from './profile.service.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.services.js';

/**
 * UsersModule – Sprint 1
 * Owners:
 *   - Meriem – T-011 (US-020 Gestion des utilisateurs)
 *   - Yassine – T-010 (US-013 Profil)
 * ProfileController is registered before UsersController so `/users/me*` matches before `/users/:id`.
 */
@Module({
  controllers: [ProfileController, UsersController],
  providers: [ProfileService, UsersService],
  exports: [UsersService],
})
export class UsersModule {}
