import type { ProjectStatus } from './index.js';

/**
 * Project priorities and DTO types (US-100 – Création d'un projet, T-017).
 *
 * Keep `PROJECT_PRIORITIES` aligned with the `Priority` enum in
 * `apps/api/prisma/schema/project.prisma`.
 */
export const PROJECT_PRIORITIES = ['BASSE', 'MOYENNE', 'HAUTE', 'CRITIQUE'] as const;

export type ProjectPriority = (typeof PROJECT_PRIORITIES)[number];

/** French labels for project priorities. */
export const PROJECT_PRIORITY_LABELS: Record<ProjectPriority, string> = {
  BASSE: 'Basse',
  MOYENNE: 'Moyenne',
  HAUTE: 'Haute',
  CRITIQUE: 'Critique',
};

/** French labels for project statuses (§11.3, T-018). */
export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  PROPOSITION: 'Proposition',
  PREPARATION: 'Préparation',
  PLANIFICATION: 'Planification',
  EN_DEVELOPPEMENT: 'En développement',
  EN_TEST: 'En test',
  EN_LIVRAISON: 'En livraison',
  TERMINE: 'Terminé',
  SUSPENDU: 'Suspendu',
  ANNULE: 'Annulé',
};

export function isProjectPriority(value: unknown): value is ProjectPriority {
  return typeof value === 'string' && (PROJECT_PRIORITIES as readonly string[]).includes(value);
}

export interface ProjectClientSummaryDto {
  id: string;
  name: string;
  status: string;
}

export interface ProjectUserSummaryDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface ProjectMemberDto {
  userId: string;
  joinedAt: string;
  user: ProjectUserSummaryDto;
}

/** A project as returned by `POST /api/projects` and `GET /api/projects/:id`. */
export interface ProjectDto {
  id: string;
  name: string;
  clientId: string;
  client: ProjectClientSummaryDto;
  teamLeadId: string;
  teamLead: ProjectUserSummaryDto;
  description: string | null;
  objectives: string | null;
  startDate: string | null;
  deadline: string | null;
  budget: number | null;
  priority: ProjectPriority;
  status: ProjectStatus;
  technologies: string[];
  gitUrl: string | null;
  members: ProjectMemberDto[];
  createdAt: string;
  updatedAt: string;
}
