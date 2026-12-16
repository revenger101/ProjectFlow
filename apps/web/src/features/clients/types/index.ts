/**
 * Client types shared between frontend and backend.
 * These mirror the Prisma model from Fatma's T-014.
 */

export type ClientType = "ENTREPRISE" | "STARTUP" | "ASSOCIATION" | "INSTITUTION" | "PARTICULIER";

export type CommercialStatus = "PROSPECT" | "EN_NEGOCIATION" | "CLIENT_ACTIF" | "INACTIF";

export type ClientLifecycleStatus = "ACTIVE" | "ARCHIVED";

export interface Client {
  id: string;
  name: string;
  type: ClientType;
  sector: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  mainContactId: string | null;
  internalNotes: string | null;
  commercialStatus: CommercialStatus;
  status: ClientLifecycleStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ClientSummary {
  id: string;
  name: string;
  type: ClientType;
  sector: string | null;
  commercialStatus: CommercialStatus;
  status: ClientLifecycleStatus;
  mainContactName: string | null;
}

export interface ClientsResponse {
  data: ClientSummary[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ListClientsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: ClientLifecycleStatus;
  commercialStatus?: CommercialStatus;
}

export const CLIENT_TYPES: { value: ClientType; label: string }[] = [
  { value: "ENTREPRISE", label: "Entreprise" },
  { value: "STARTUP", label: "Startup" },
  { value: "ASSOCIATION", label: "Association" },
  { value: "INSTITUTION", label: "Institution" },
  { value: "PARTICULIER", label: "Particulier" },
];

export const COMMERCIAL_STATUSES: { value: CommercialStatus; label: string }[] = [
  { value: "PROSPECT", label: "Prospect" },
  { value: "EN_NEGOCIATION", label: "En négociation" },
  { value: "CLIENT_ACTIF", label: "Client actif" },
  { value: "INACTIF", label: "Inactif" },
];

export const LIFECYCLE_STATUSES: { value: ClientLifecycleStatus; label: string }[] = [
  { value: "ACTIVE", label: "Actif" },
  { value: "ARCHIVED", label: "Archivé" },
];

export function getClientTypeLabel(type: ClientType): string {
  return CLIENT_TYPES.find((t) => t.value === type)?.label ?? type;
}

export function getCommercialStatusLabel(status: CommercialStatus): string {
  return COMMERCIAL_STATUSES.find((s) => s.value === status)?.label ?? status;
}

export function getLifecycleStatusLabel(status: ClientLifecycleStatus): string {
  return LIFECYCLE_STATUSES.find((s) => s.value === status)?.label ?? status;
}
