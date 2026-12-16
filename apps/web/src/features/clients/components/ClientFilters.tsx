"use client";

/* eslint-disable react-hooks/set-state-in-effect -- Syncing controlled input with external prop changes */

import { useState, useRef, useCallback, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import type { ListClientsQuery, CommercialStatus, ClientLifecycleStatus } from "../types";
import { COMMERCIAL_STATUSES, LIFECYCLE_STATUSES } from "../types";

const ALL_SENTINEL = "ALL";

interface ClientFiltersProps {
  query: ListClientsQuery;
  onQueryChange: (query: ListClientsQuery) => void;
  hasFilters: boolean;
  onResetQuery: () => void;
}

export function ClientFilters({ query, onQueryChange, hasFilters, onResetQuery }: ClientFiltersProps) {
  const [search, setSearch] = useState(query.search ?? "");
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Sync local search state with query prop (e.g., when filters are cleared externally)
  useEffect(() => {
    setSearch(query.search ?? "");
  }, [query.search]);

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => {
        searchTimeoutRef.current = null;
        onQueryChange({ search: value || undefined });
      }, 300);
    },
    [onQueryChange],
  );

  const handleStatusChange = useCallback(
    (value: string) => {
      onQueryChange({ status: value === ALL_SENTINEL ? undefined : (value as ClientLifecycleStatus) });
    },
    [onQueryChange],
  );

  const handleCommercialStatusChange = useCallback(
    (value: string) => {
      onQueryChange({ commercialStatus: value === ALL_SENTINEL ? undefined : (value as CommercialStatus) });
    },
    [onQueryChange],
  );

  const handleClear = useCallback(() => {
    setSearch("");
    onResetQuery();
  }, [onResetQuery]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = null;
      }
    };
  }, []);

  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-4 p-4 bg-card border rounded-lg">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Rechercher par nom, secteur, email..."
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Select value={query.status ?? ALL_SENTINEL} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_SENTINEL}>Tous les statuts</SelectItem>
            {LIFECYCLE_STATUSES.map((s: { value: ClientLifecycleStatus; label: string }) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={query.commercialStatus ?? ALL_SENTINEL} onValueChange={handleCommercialStatusChange}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Statut commercial" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_SENTINEL}>Tous les statuts commerciaux</SelectItem>
            {COMMERCIAL_STATUSES.map((s: { value: CommercialStatus; label: string }) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClear}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Effacer les filtres</span>
          </Button>
        )}
      </div>
    </div>
  );
}
