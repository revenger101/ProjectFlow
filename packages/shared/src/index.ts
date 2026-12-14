/**
 * @projectflow/shared
 *
 * Constantes et types partagés entre l'API (NestJS) et le Web (Next.js).
 * Voir README.md pour le contenu prévu au Sprint 1.
 */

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
