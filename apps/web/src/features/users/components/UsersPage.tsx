"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchRoles, fetchUsers } from "../api";
import type {
  RoleOption,
  User,
  UsersFilters,
  UsersPage as UsersPageData,
} from "../types";
import { ToggleStatusDialog } from "./ToggleStatusDialog";
import { UserFormDialog } from "./UserFormDialog";

const ALL = "all";

export function UsersPage() {
  const [filters, setFilters] = useState<UsersFilters>({
    search: "",
    role: "",
    status: "",
    page: 1,
  });
  const [searchInput, setSearchInput] = useState("");
const [roles, setRoles] = useState<RoleOption[]>([]);
const [loaded, setLoaded] = useState<{ key: string; page: UsersPageData } | null>(null);
const [reloadKey, setReloadKey] = useState(0);

const requestKey = JSON.stringify([filters, reloadKey]);
const loading = loaded?.key !== requestKey;
const result = loaded?.page ?? null;

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [toggling, setToggling] = useState<User | null>(null);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // Rôles pour le filtre et le formulaire
  useEffect(() => {
    fetchRoles()
      .then(setRoles)
      .catch(() => toast.error("Impossible de charger les rôles"));
  }, []);

  // Recherche avec délai (300 ms)
  useEffect(() => {
    const t = setTimeout(
      () => setFilters((f) => (f.search === searchInput ? f : { ...f, search: searchInput, page: 1 })),
      300,
    );
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
  let cancelled = false;
  fetchUsers(filters)
    .then((page) => {
      if (!cancelled) setLoaded({ key: requestKey, page });
    })
    .catch((e) => {
      if (cancelled) return;
      toast.error(e instanceof Error ? e.message : "Chargement impossible");
      setLoaded({
        key: requestKey,
        page: { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 1 } },
      });
    });
  return () => {
    cancelled = true;
  };
}, [filters, requestKey]);

  const users = result?.data ?? [];
  const meta = result?.meta;

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          Créer un utilisateur
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          className="w-full sm:w-72"
          placeholder="Rechercher par nom ou email"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <Select
          value={filters.role || ALL}
          onValueChange={(v) =>
            setFilters((f) => ({ ...f, role: v === ALL ? "" : v, page: 1 }))
          }
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Rôle" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tous les rôles</SelectItem>
            {roles.map((r) => (
              <SelectItem key={r.id} value={r.code}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.status || ALL}
          onValueChange={(v) =>
            setFilters((f) => ({
              ...f,
              status: v === ALL ? "" : (v as UsersFilters["status"]),
              page: 1,
            }))
          }
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Tous les statuts</SelectItem>
            <SelectItem value="active">Actifs</SelectItem>
            <SelectItem value="inactive">Désactivés</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading &&
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 5 }).map((__, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!loading && users.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  Aucun utilisateur ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">
                    {u.firstName} {u.lastName}
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>{u.role.label}</TableCell>
                  <TableCell>
                    <Badge variant={u.isActive ? "default" : "secondary"}>
                      {u.isActive ? "Actif" : "Désactivé"}
                    </Badge>
                  </TableCell>
                  <TableCell className="space-x-2 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(u);
                        setFormOpen(true);
                      }}
                    >
                      Modifier
                    </Button>
                    <Button
                      variant={u.isActive ? "destructive" : "outline"}
                      size="sm"
                      onClick={() => setToggling(u)}
                    >
                      {u.isActive ? "Désactiver" : "Activer"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      {meta && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {meta.total} utilisateur{meta.total > 1 ? "s" : ""} · page {meta.page} sur{" "}
            {meta.totalPages}
          </span>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={meta.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
            >
              Précédent
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={meta.page >= meta.totalPages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
            >
              Suivant
            </Button>
          </div>
        </div>
      )}

      <UserFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        user={editing}
        roles={roles}
        onSaved={reload}
      />
      <ToggleStatusDialog user={toggling} onClose={() => setToggling(null)} onDone={reload} />
    </div>
  );
}
