import { SetMetadata } from '@nestjs/common';

/**
 * @Roles(...) – protects a route by role.
 *
 * STUB pending T-013 (Rami). Rami owns the full implementation (RolesGuard +
 * permissions.ts). This stub only sets the 'roles' metadata so that the
 * projects controller can compile and be reviewed now. Replace this file
 * once T-013 is done.
 *
 * Roles authorized to change a project status (US-101 / T-018):
 *   SUPER_ADMIN, TEAM_LEAD, PROJECT_MANAGER
 */
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
