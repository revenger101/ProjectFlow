import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { CdcModule } from './cdc/cdc.module.js';
import { ClientsModule } from './clients/clients.module.js';
import { validateEnv } from './config/env.validation.js';
import { ContactsModule } from './contacts/contacts.module.js';
import { HealthModule } from './health/health.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProjectsModule } from './projects/projects.module.js';
import { RolesModule } from './roles/roles.module.js';
import { UsersModule } from './users/users.module.js';
import { MembersModule } from './members/members.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      // Local: .env at the monorepo root. Docker / CI: real environment variables.
      envFilePath: ['.env', '../../.env'],
      validate: validateEnv,
    }),
    PrismaModule,
    HealthModule,
    // Domain modules (Sprint 1) – registered now to avoid conflicts on this file.
    AuthModule,
    UsersModule,
    RolesModule,
    ClientsModule,
    ContactsModule,
    ProjectsModule,
    CdcModule,
        // Domain modules (Sprint 2) 
    MembersModule
  ],
})
export class AppModule {}
