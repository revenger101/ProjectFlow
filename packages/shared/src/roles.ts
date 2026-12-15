/**
 * Role codes of the platform (US-021 – Attribution des rôles, T-012).
 *
 * Single source of truth shared by the API and the web app:
 *   - API: `Role.code` in Prisma, `@Roles(...)` decorator and permission matrix (T-013);
 *   - Web: `RoleBadge`, role selection, `<Can>` (T-013).
 *
 * The order is the display order (from the most to the least privileged).
 * Must stay identical to the `RoleCode` enum of apps/api/prisma/schema/role.prisma
 * (checked by a unit test in apps/api).
 */
export const ROLE_CODES = [
  'SUPER_ADMIN',
  'TEAM_LEAD',
  'PROJECT_MANAGER',
  'DEVELOPER',
  'DESIGNER',
  'QA',
  'CLIENT',
] as const;

export type RoleCode = (typeof ROLE_CODES)[number];

/** Label shown in the interface (French). */
export const ROLE_LABELS: Record<RoleCode, string> = {
  SUPER_ADMIN: 'Super Administrateur',
  TEAM_LEAD: 'Team Lead',
  PROJECT_MANAGER: 'Project Manager',
  DEVELOPER: 'Développeur',
  DESIGNER: 'Designer',
  QA: 'QA',
  CLIENT: 'Client',
};

export function isRoleCode(value: unknown): value is RoleCode {
  return typeof value === 'string' && (ROLE_CODES as readonly string[]).includes(value);
}

/** A role as returned by `GET /api/roles`. */
export interface RoleDto {
  id: string;
  code: RoleCode;
  label: string;
}
