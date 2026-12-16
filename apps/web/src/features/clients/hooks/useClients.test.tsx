import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import type { ClientSummary, ClientsResponse, ListClientsQuery } from "../types";
import { useClients } from "./useClients";

const { listClientsMock, archiveClientMock, restoreClientMock } = vi.hoisted(() => ({
  listClientsMock: vi.fn(),
  archiveClientMock: vi.fn(),
  restoreClientMock: vi.fn(),
}));

vi.mock("../api", () => ({
  listClients: listClientsMock,
  archiveClient: archiveClientMock,
  restoreClient: restoreClientMock,
}));

function makeClient(id: string, name: string): ClientSummary {
  return {
    id,
    name,
    type: "ENTREPRISE",
    sector: "Technologie",
    commercialStatus: "CLIENT_ACTIF",
    status: "ACTIVE",
    mainContactName: null,
  };
}

function makeResponse(query: ListClientsQuery, data: ClientSummary[] = []): ClientsResponse {
  return {
    data,
    meta: {
      page: query.page ?? 1,
      limit: query.limit ?? 10,
      total: data.length,
      totalPages: 1,
    },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  // Default: echo the requested page back so the page-sync effect stays quiet.
  listClientsMock.mockImplementation(async (query: ListClientsQuery) => makeResponse(query));
});

describe("useClients", () => {
  it("updates one filter without dropping the others and clears with an explicit undefined", async () => {
    const { result } = renderHook(() => useClients({ page: 1, limit: 10 }));
    await waitFor(() => expect(result.current.response).not.toBeNull());

    act(() => result.current.setQuery({ search: "acme" }));
    await waitFor(() => expect(result.current.query.search).toBe("acme"));

    act(() => result.current.setQuery({ status: "ARCHIVED" }));
    await waitFor(() => expect(result.current.query.status).toBe("ARCHIVED"));
    expect(result.current.query.search).toBe("acme");

    act(() => result.current.setQuery({ search: undefined }));
    await waitFor(() => expect(result.current.query.search).toBeUndefined());
    expect(result.current.query.status).toBe("ARCHIVED");
  });

  it("resets to page 1 when a filter changes but keeps the page on page-only updates", async () => {
    const { result } = renderHook(() => useClients({ page: 1, limit: 10 }));
    await waitFor(() => expect(result.current.response).not.toBeNull());

    act(() => result.current.setQuery({ page: 2 }));
    await waitFor(() => expect(result.current.query.page).toBe(2));

    act(() => result.current.setQuery({ commercialStatus: "PROSPECT" }));
    await waitFor(() => expect(result.current.query.commercialStatus).toBe("PROSPECT"));
    expect(result.current.query.page).toBe(1);
  });

  it("resetQuery clears every filter and restores default pagination", async () => {
    const { result } = renderHook(() => useClients({ page: 1, limit: 10 }));
    await waitFor(() => expect(result.current.response).not.toBeNull());

    act(() =>
      result.current.setQuery({
        search: "acme",
        status: "ARCHIVED",
        commercialStatus: "PROSPECT",
      }),
    );
    await waitFor(() => expect(result.current.query.commercialStatus).toBe("PROSPECT"));

    // Filters reset the page; move to a later page afterwards to prove resetQuery
    // restores pagination too.
    act(() => result.current.setQuery({ page: 3, limit: 25 }));
    await waitFor(() => expect(result.current.query.page).toBe(3));

    act(() => result.current.resetQuery());

    expect(result.current.query).toEqual({
      page: 1,
      limit: 10,
      search: undefined,
      status: undefined,
      commercialStatus: undefined,
    });
  });

  it("syncs the requested page when the API clamps it to the last valid page", async () => {
    listClientsMock.mockImplementation(async (query: ListClientsQuery) => makeResponse({ ...query, page: 1 }));

    const { result } = renderHook(() => useClients({ page: 1, limit: 10 }));
    await waitFor(() => expect(result.current.response).not.toBeNull());

    act(() => result.current.setQuery({ page: 3 }));
    await waitFor(() => expect(result.current.query.page).toBe(1));
  });

  it("ignores a stale response that resolves after a newer one", async () => {
    const resolvers: Array<(value: ClientsResponse) => void> = [];
    listClientsMock.mockImplementation(() => new Promise<ClientsResponse>((resolve) => resolvers.push(resolve)));

    const { result } = renderHook(() => useClients({ page: 1, limit: 10 }));
    await waitFor(() => expect(resolvers).toHaveLength(1));

    act(() => result.current.setQuery({ search: "a" }));
    await waitFor(() => expect(resolvers).toHaveLength(2));

    act(() => result.current.setQuery({ search: "b" }));
    await waitFor(() => expect(resolvers).toHaveLength(3));

    await act(async () => {
      resolvers[2](makeResponse({ page: 1, limit: 10 }, [makeClient("new", "Newest")]));
    });
    await waitFor(() => expect(result.current.response?.data[0]?.name).toBe("Newest"));

    await act(async () => {
      resolvers[1](makeResponse({ page: 1, limit: 10 }, [makeClient("old", "Older")]));
    });

    expect(result.current.response?.data[0]?.name).toBe("Newest");
    expect(result.current.isLoading).toBe(false);
  });

  it("refetches the list after archiving and restoring", async () => {
    archiveClientMock.mockResolvedValue(makeClient("c1", "Acme"));
    restoreClientMock.mockResolvedValue(makeClient("c1", "Acme"));

    const { result } = renderHook(() => useClients({ page: 1, limit: 10 }));
    await waitFor(() => expect(result.current.response).not.toBeNull());
    const callsAfterLoad = listClientsMock.mock.calls.length;

    await act(async () => {
      await result.current.archive("c1");
    });
    expect(archiveClientMock).toHaveBeenCalledWith("c1");
    expect(listClientsMock.mock.calls.length).toBe(callsAfterLoad + 1);

    await act(async () => {
      await result.current.restore("c1");
    });
    expect(restoreClientMock).toHaveBeenCalledWith("c1");
    expect(listClientsMock.mock.calls.length).toBe(callsAfterLoad + 2);
  });
});
