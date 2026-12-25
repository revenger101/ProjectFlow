import { Module } from '@nestjs/common';
import { MembersController } from './members.controller.js';
import { MembersService } from './members.service.js';
import { SkillsController } from './skills.controller.js';
import { SkillsService } from './skills.service.js';

/**
 * MembersModule – profils des membres et compétences.
 * Owner: Meriem – T-033 (US-090 Profil et compétences)
 * Used by: Bechir (T-034, affectation), Ibrahim Gaha (T-035, charge) –
 * ils peuvent injecter MembersService / SkillsService (exportés).
 */
@Module({
  controllers: [MembersController, SkillsController],
  providers: [MembersService, SkillsService],
  exports: [MembersService, SkillsService],
})
export class MembersModule {}
