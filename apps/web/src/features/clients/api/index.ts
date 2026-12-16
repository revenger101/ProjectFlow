/**
 * Client API functions.
 * Currently uses fixtures; will be replaced with real HTTP calls when the backend is ready.
 * All functions have the same signature as the future real API.
 */

import type { Client, ClientsResponse, ListClientsQuery } from "../types";

// Use fixtures for now; replace with real API calls after Fatma's foundation merges
import * as fixtureApi from "./fixtures";

const USE_FIXTURES = true; // Set to false when real API is ready

export async function listClients(query: ListClientsQuery = {}): Promise<ClientsResponse> {
  if (USE_FIXTURES) return fixtureApi.listClients(query);

  // TODO: Replace with real API call
  // const params = new URLSearchParams();
  // if (query.page) params.set('page', String(query.page));
  // if (query.limit) params.set('limit', String(query.limit));
  // if (query.search) params.set('search', query.search);
  // if (query.status) params.set('status', query.status);
  // if (query.commercialStatus) params.set('commercialStatus', query.commercialStatus);
  // const res = await fetch(`/api/clients?${params.toString()}`);
  // if (!res.ok) throw new Error('Failed to fetch clients');
  // return res.json();
  throw new Error("Real API not implemented yet");
}

export async function getClient(id: string): Promise<Client | null> {
  if (USE_FIXTURES) return fixtureApi.getClient(id);

  // TODO: Replace with real API call
  // const res = await fetch(`/api/clients/${id}`);
  // if (res.status === 404) return null;
  // if (!res.ok) throw new Error('Failed to fetch client');
  // return res.json();
  throw new Error("Real API not implemented yet");
}

export async function updateClient(id: string, data: Partial<Client>): Promise<Client> {
  if (USE_FIXTURES) return fixtureApi.updateClient(id, data);

  // TODO: Replace with real API call
  // const res = await fetch(`/api/clients/${id}`, {
  //   method: 'PATCH',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(data),
  // });
  // if (!res.ok) throw new Error('Failed to update client');
  // return res.json();
  throw new Error("Real API not implemented yet");
}

export async function archiveClient(id: string): Promise<Client> {
  if (USE_FIXTURES) return fixtureApi.archiveClient(id);

  // TODO: Replace with real API call
  // const res = await fetch(`/api/clients/${id}/archive`, { method: 'PATCH' });
  // if (!res.ok) throw new Error('Failed to archive client');
  // return res.json();
  throw new Error("Real API not implemented yet");
}

export async function restoreClient(id: string): Promise<Client> {
  if (USE_FIXTURES) return fixtureApi.restoreClient(id);

  // TODO: Replace with real API call
  // const res = await fetch(`/api/clients/${id}/restore`, { method: 'PATCH' });
  // if (!res.ok) throw new Error('Failed to restore client');
  // return res.json();
  throw new Error("Real API not implemented yet");
}
