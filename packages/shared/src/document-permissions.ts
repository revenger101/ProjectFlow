/**
 * Document permissions matrix (US-073 – Permissions des documents, T-032).
 *
 * Single source of truth shared by the API and the web app:
 *   - API: `DocumentPermission` defaults enforced on document routes;
 *   - Web: role matrix view/edit in the Document permissions screen.
 *
 * Default rules per category (T-032, accepted by Team Lead 18/12):
 *   - CONTRAT & FACTURE: SUPER_ADMIN, TEAM_LEAD, PROJECT_MANAGER only (view + edit);
 *   - DEVIS: same as above + canView for DEVELOPER, DESIGNER, QA;
 *   - BON_DE_LIVRAISON, COMPTE_RENDU, AUTRE: all roles canView;
 *   - Only SUPER_ADMIN, TEAM_LEAD, PROJECT_MANAGER canEdit by default.
 */

import type { RoleCode } from './roles.js';
import { ROLE_CODES } from './roles.js';

export const DOCUMENT_CATEGORIES = [
  'CONTRAT',
  'FACTURE',
  'DEVIS',
  'BON_DE_LIVRAISON',
  'COMPTE_RENDU',
  'AUTRE',
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

/** French labels shown in the interface. */
export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  CONTRAT: 'Contrat',
  FACTURE: 'Facture',
  DEVIS: 'Devis',
  BON_DE_LIVRAISON: 'Bon de livraison',
  COMPTE_RENDU: 'Compte rendu',
  AUTRE: 'Autre',
};

/** Actions logged by AccessDeniedLog. */
export const DOCUMENT_ACTIONS = ['DOWNLOAD', 'EDIT', 'VIEW_VERSIONS'] as const;

export type DocumentAction = (typeof DOCUMENT_ACTIONS)[number];

/**
 * Default permission rules per document category, keyed by role code.
 * Each entry lists the roles that get the permission by default.
 */
export const DEFAULT_DOCUMENT_PERMISSIONS: Record<
  DocumentCategory,
  { canView: RoleCode[]; canEdit: RoleCode[] }
> = {
  CONTRAT: {
    canView: ['SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER'],
    canEdit: ['SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER'],
  },
  FACTURE: {
    canView: ['SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER'],
    canEdit: ['SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER'],
  },
  DEVIS: {
    canView: [
      'SUPER_ADMIN',
      'TEAM_LEAD',
      'PROJECT_MANAGER',
      'DEVELOPER',
      'DESIGNER',
      'QA',
    ],
    canEdit: ['SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER'],
  },
  BON_DE_LIVRAISON: {
    canView: [...ROLE_CODES],
    canEdit: ['SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER'],
  },
  COMPTE_RENDU: {
    canView: [...ROLE_CODES],
    canEdit: ['SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER'],
  },
  AUTRE: {
    canView: [...ROLE_CODES],
    canEdit: ['SUPER_ADMIN', 'TEAM_LEAD', 'PROJECT_MANAGER'],
  },
};

/** A document permission as returned by the API. */
export interface DocumentPermissionDto {
  id: string;
  documentId: string;
  role: RoleCode;
  canView: boolean;
  canEdit: boolean;
}

/** A document as returned by the API. */
export interface DocumentDto {
  id: string;
  title: string;
  category: DocumentCategory;
  fileUrl: string | null;
  projectId: string | null;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

/** An access-denied log entry as returned by the API. */
export interface AccessDeniedLogDto {
  id: string;
  userId: string;
  documentId: string;
  action: DocumentAction;
  createdAt: string;
}

export function isDocumentCategory(value: unknown): value is DocumentCategory {
  return typeof value === 'string' && (DOCUMENT_CATEGORIES as readonly string[]).includes(value);
}

export function isDocumentAction(value: unknown): value is DocumentAction {
  return typeof value === 'string' && (DOCUMENT_ACTIONS as readonly string[]).includes(value);
}

/** Roles allowed by default to view documents of a given category. */
export function defaultCanViewRoles(category: DocumentCategory): readonly RoleCode[] {
  return DEFAULT_DOCUMENT_PERMISSIONS[category].canView;
}

/** Roles allowed by default to edit documents of a given category. */
export function defaultCanEditRoles(category: DocumentCategory): readonly RoleCode[] {
  return DEFAULT_DOCUMENT_PERMISSIONS[category].canEdit;
}

/** Is a role allowed by default to view a document of this category? */
export function defaultCanView(category: DocumentCategory, role: RoleCode): boolean {
  return defaultCanViewRoles(category).includes(role);
}

/** Is a role allowed by default to edit a document of this category? */
export function defaultCanEdit(category: DocumentCategory, role: RoleCode): boolean {
  return defaultCanEditRoles(category).includes(role);
}
