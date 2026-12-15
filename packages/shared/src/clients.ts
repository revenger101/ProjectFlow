/**
 * Client types and statuses (US-030 – Création d'un client, T-014).
 *
 * Single source of truth shared by the API and the web app:
 *   - API: `ClientType` / `ClientStatus` enums in Prisma (apps/api/prisma/schema/client.prisma);
 *   - Web: client forms, filters and badges.
 *
 * The `ClientType` and `ClientStatus` enums of the Prisma schema must keep the same values.
 */
export const CLIENT_TYPES = ['ENTREPRISE', 'PARTICULIER'] as const;

export type ClientType = (typeof CLIENT_TYPES)[number];

/** Label shown in the interface (French). */
export const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
  ENTREPRISE: 'Entreprise',
  PARTICULIER: 'Particulier',
};

export const CLIENT_STATUSES = ['ACTIF', 'INACTIF', 'ARCHIVE'] as const;

export type ClientStatus = (typeof CLIENT_STATUSES)[number];

/** Label shown in the interface (French). */
export const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
  ACTIF: 'Actif',
  INACTIF: 'Inactif',
  ARCHIVE: 'Archivé',
};

export function isClientType(value: unknown): value is ClientType {
  return typeof value === 'string' && (CLIENT_TYPES as readonly string[]).includes(value);
}

export function isClientStatus(value: unknown): value is ClientStatus {
  return typeof value === 'string' && (CLIENT_STATUSES as readonly string[]).includes(value);
}

/** A client as returned by the API, e.g. `POST /api/clients`. */
export interface ClientDto {
  id: string;
  name: string;
  type: ClientType;
  industry: string | null;
  legalForm: string | null;
  taxId: string | null;
  rne: string | null;
  email: string;
  phone: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  postalCode: string | null;
  country: string;
  notes: string | null;
  status: ClientStatus;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
