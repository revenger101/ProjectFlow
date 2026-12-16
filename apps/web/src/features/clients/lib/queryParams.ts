/**
 * URL <-> query helpers for the client list.
 * Keeping filters in the URL lets refresh, back/forward and shared links
 * restore the same view.
 */

import type { ClientLifecycleStatus, CommercialStatus, ListClientsQuery } from "../types";
import { COMMERCIAL_STATUSES, LIFECYCLE_STATUSES } from "../types";

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

type QueryStringReader = { get(name: string): string | null };

function toPositiveInt(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}

function isLifecycleStatus(value: string | null): value is ClientLifecycleStatus {
  return LIFECYCLE_STATUSES.some((status) => status.value === value);
}

function isCommercialStatus(value: string | null): value is CommercialStatus {
  return COMMERCIAL_STATUSES.some((status) => status.value === value);
}

function normalizeSearch(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function parseClientsQuery(params: QueryStringReader): ListClientsQuery {
  const search = normalizeSearch(params.get("search") ?? undefined);
  const status = params.get("status");
  const commercialStatus = params.get("commercialStatus");

  return {
    page: toPositiveInt(params.get("page"), DEFAULT_PAGE),
    limit: Math.min(toPositiveInt(params.get("limit"), DEFAULT_LIMIT), MAX_LIMIT),
    search,
    status: isLifecycleStatus(status) ? status : undefined,
    commercialStatus: isCommercialStatus(commercialStatus) ? commercialStatus : undefined,
  };
}

export function serializeClientsQuery(query: ListClientsQuery): string {
  const params = new URLSearchParams();
  const search = normalizeSearch(query.search);

  if (search) params.set("search", search);
  if (query.status) params.set("status", query.status);
  if (query.commercialStatus) params.set("commercialStatus", query.commercialStatus);
  if (query.page !== undefined && query.page !== DEFAULT_PAGE) {
    params.set("page", String(query.page));
  }
  if (query.limit !== undefined && query.limit !== DEFAULT_LIMIT) {
    params.set("limit", String(query.limit));
  }

  return params.toString();
}

export function areQueriesEqual(a: ListClientsQuery, b: ListClientsQuery): boolean {
  return (
    (a.page ?? DEFAULT_PAGE) === (b.page ?? DEFAULT_PAGE) &&
    (a.limit ?? DEFAULT_LIMIT) === (b.limit ?? DEFAULT_LIMIT) &&
    normalizeSearch(a.search) === normalizeSearch(b.search) &&
    (a.status ?? undefined) === (b.status ?? undefined) &&
    (a.commercialStatus ?? undefined) === (b.commercialStatus ?? undefined)
  );
}
