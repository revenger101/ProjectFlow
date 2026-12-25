import type { RoleCode } from './roles.js';

export const PERMISSIONS = {
  'users:manage': ['SUPER_ADMIN'],
  'clients:manage': ['SUPER_ADMIN', 'TEAM_LEAD'],
  'projects:create': ['SUPER_ADMIN', 'TEAM_LEAD'],
  'projects:status': ['SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER'],

   // T-033 (Meriem) : profils des membres et compétences
  
  'members:manage': ['SUPER_ADMIN', 'TEAM_LEAD'],
  'skills:manage': ['SUPER_ADMIN', 'TEAM_LEAD'],
} as const satisfies Record<string, readonly RoleCode[]>;