/**
 * Hook for managing client list state and operations.
 */
/* eslint-disable react-hooks/set-state-in-effect -- Data fetching pattern requires state updates in effect */

import { useState, useCallback, useEffect, useRef } from "react";
import type { ClientsResponse, ListClientsQuery } from "../types";
import { listClients, archiveClient, restoreClient } from "../api";

export interface UseClientsReturn {
  response: ClientsResponse | null;
  isLoading: boolean;
  error: Error | null;
  query: ListClientsQuery;
  setQuery: (query: ListClientsQuery | ((prev: ListClientsQuery) => ListClientsQuery)) => void;
  replaceQuery: (query: ListClientsQuery) => void;
  resetQuery: () => void;
  refresh: () => Promise<void>;
  archive: (id: string) => Promise<void>;
  restore: (id: string) => Promise<void>;
}

export function useClients(initialQuery: ListClientsQuery = {}): UseClientsReturn {
  const [response, setResponse] = useState<ClientsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [query, setQueryState] = useState<ListClientsQuery>({
    page: 1,
    limit: 10,
    ...initialQuery,
  });

  // Monotonic request id: only the newest request may write state.
  const requestIdRef = useRef(0);

  const fetchClients = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    try {
      const data = await listClients(query);
      if (requestId !== requestIdRef.current) return; // stale response
      setResponse(data);
      // Keep the requested page in sync when the server clamps it (e.g. after
      // archiving the last item on the final page). This triggers one refetch
      // on the now-valid page and then settles.
      if (data.meta.page !== (query.page ?? 1)) {
        setQueryState((prevState) => ({ ...prevState, page: data.meta.page }));
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return; // stale failure
      setError(err instanceof Error ? err : new Error("Erreur inconnue"));
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, [query]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  // Invalidate any in-flight request when the component unmounts.
  useEffect(() => {
    const requestRef = requestIdRef;
    return () => {
      requestRef.current++;
    };
  }, []);

  const setQuery = useCallback((newQuery: ListClientsQuery | ((prev: ListClientsQuery) => ListClientsQuery)) => {
    setQueryState((prevState: ListClientsQuery) => {
      const next = typeof newQuery === "function" ? newQuery(prevState) : newQuery;
      // Merge: explicitly provided values (including undefined) override previous values
      const merged: ListClientsQuery = {
        ...prevState,
        ...next,
        page: next.page ?? prevState.page,
        limit: next.limit ?? prevState.limit,
      };
      // Reset to page 1 when search or filters change (but not when only page changes)
      if (
        prevState.search !== merged.search ||
        prevState.status !== merged.status ||
        prevState.commercialStatus !== merged.commercialStatus
      ) {
        return { ...merged, page: 1 };
      }
      return merged;
    });
  }, []);

  const resetQuery = useCallback(() => {
    setQueryState((prevState: ListClientsQuery) => ({
      ...prevState,
      page: 1,
      limit: 10,
      search: undefined,
      status: undefined,
      commercialStatus: undefined,
    }));
  }, []);

  // Replace the whole query (used when adopting URL params from outside,
  // e.g. back/forward navigation) without resetting the page.
  const replaceQuery = useCallback((nextQuery: ListClientsQuery) => {
    setQueryState({ page: 1, limit: 10, ...nextQuery });
  }, []);

  const refresh = useCallback(async () => {
    await fetchClients();
  }, [fetchClients]);

  const archive = useCallback(
    async (id: string) => {
      setError(null);
      try {
        await archiveClient(id);
        await fetchClients();
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Échec de l'archivage"));
        throw err;
      }
    },
    [fetchClients],
  );

  const restore = useCallback(
    async (id: string) => {
      setError(null);
      try {
        await restoreClient(id);
        await fetchClients();
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Échec de la restauration"));
        throw err;
      }
    },
    [fetchClients],
  );

  return {
    response,
    isLoading,
    error,
    query,
    setQuery,
    replaceQuery,
    resetQuery,
    refresh,
    archive,
    restore,
  };
}
