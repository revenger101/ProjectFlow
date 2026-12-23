/**
 * @projectflow/shared
 *
 * Constantes et types partagés entre l'API (NestJS) et le Web (Next.js).
 * Voir README.md pour le contenu et les responsables.
 */

// Rôles – Shamseddine (T-012)
export * from './roles.js';

// Statuts de projet – Salmen (T-018)
export const PROJECT_STATUSES = [
  'PROPOSITION',
  'PREPARATION',
  'PLANIFICATION',
  'EN_DEVELOPPEMENT',
  'EN_TEST',
  'EN_LIVRAISON',
  'TERMINE',
  'SUSPENDU',
  'ANNULE',
] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export * from './clients.js';
export * from './projects.js';
export * from './permissions.js';
export * from './document-permissions.js';
