"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { ClientFilters } from "./ClientFilters";
import { ClientsTable } from "./ClientsTable";
import { Pagination } from "./Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { useClients } from "../hooks/useClients";
import { areQueriesEqual, parseClientsQuery, serializeClientsQuery } from "../lib/queryParams";
import { toast } from "sonner";

export function ClientsPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isArchiving, setIsArchiving] = useState<string | null>(null);

  const urlQuery = useMemo(() => parseClientsQuery(searchParams), [searchParams]);

  const { response, isLoading, error, query, setQuery, replaceQuery, resetQuery, archive, restore } =
    useClients(urlQuery);

  // Keep the URL in sync with the current query so filters survive refresh,
  // back/forward navigation and shared links.
  useEffect(() => {
    const next = serializeClientsQuery(query);
    if (next === searchParams.toString()) return;
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }, [query, pathname, router, searchParams]);

  // Adopt query changes coming from outside (back/forward, pasted link).
  const lastUrlRef = useRef(searchParams.toString());
  useEffect(() => {
    const current = searchParams.toString();
    if (current === lastUrlRef.current) return;
    lastUrlRef.current = current;
    const nextQuery = parseClientsQuery(searchParams);
    if (!areQueriesEqual(nextQuery, query)) {
      replaceQuery(nextQuery);
    }
  }, [searchParams, query, replaceQuery]);

  const hasFilters = !!(query.search || query.status || query.commercialStatus);

  const handleArchive = async (id: string, name: string, isArchived: boolean) => {
    setIsArchiving(id);
    try {
      if (isArchived) {
        await restore(id);
        toast.success(`Client « ${name} » restauré avec succès.`);
      } else {
        await archive(id);
        toast.success(`Client « ${name} » archivé avec succès.`);
      }
    } catch {
      toast.error(isArchived ? "Échec de la restauration" : "Échec de l'archivage");
    } finally {
      setIsArchiving(null);
    }
  };

  if (isLoading && !response) {
    return (
      <>
        <PageHeader title="Clients" description="Liste des clients, filtrable par statut." />
        <div className="space-y-4">
          <ClientFilters query={query} onQueryChange={setQuery} hasFilters={false} onResetQuery={resetQuery} />
          <div className="rounded-md border overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="p-3 text-left">Nom</th>
                  <th className="p-3 text-left">Type</th>
                  <th className="p-3 text-left hidden md:table-cell">Secteur</th>
                  <th className="p-3 text-left">Statut commercial</th>
                  <th className="p-3 text-left">Statut</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b">
                    <td className="p-3">
                      <Skeleton className="h-4 w-40" />
                    </td>
                    <td className="p-3">
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className="p-3 hidden md:table-cell">
                      <Skeleton className="h-4 w-32" />
                    </td>
                    <td className="p-3">
                      <Skeleton className="h-4 w-32" />
                    </td>
                    <td className="p-3">
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className="p-3 text-right">
                      <Skeleton className="h-4 w-16" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Clients" description="Liste des clients, filtrable par statut." />
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
          <p>Erreur lors du chargement des clients : {error.message}</p>
          <button onClick={() => setQuery({ ...query })} className="mt-2 text-sm underline">
            Réessayer
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Clients" description="Liste des clients, filtrable par statut." />
      <ClientFilters query={query} onQueryChange={setQuery} hasFilters={hasFilters} onResetQuery={resetQuery} />
      <ClientsTable
        clients={response?.data ?? []}
        onEdit={(id) => {
          router.push(`/clients/${id}/edit`);
        }}
        onArchive={handleArchive}
        isArchiving={isArchiving}
      />
      {response && (
        <Pagination
          page={response.meta.page}
          totalPages={response.meta.totalPages}
          onPageChange={(page) => setQuery({ page })}
        />
      )}
    </>
  );
}
