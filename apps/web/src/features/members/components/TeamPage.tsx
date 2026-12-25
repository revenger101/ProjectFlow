"use client";

import { isRoleCode } from "@projectflow/shared";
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
import { RoleBadge } from "@/features/roles/components/role-badge";
import { fetchMembers, fetchSkills } from "../api";
import { skillLevelLabel, type MemberDto, type MembersFilters, type SkillDto } from "../types";
import { MemberProfileDialog } from "./MemberProfileDialog";

const ALL = "all";

export function TeamPage() {
  const [filters, setFilters] = useState<MembersFilters>({ search: "", skillId: "" });
  const [searchInput, setSearchInput] = useState("");
  const [skills, setSkills] = useState<SkillDto[]>([]);
  const [loaded, setLoaded] = useState<{ key: string; members: MemberDto[] } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<MemberDto | null>(null);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // Chargement en cours = les données reçues ne correspondent pas aux filtres actuels
  const requestKey = JSON.stringify([filters, reloadKey]);
  const loading = loaded?.key !== requestKey;
  const members = loaded?.members ?? [];

  // Liste des compétences (filtre et formulaire)
  useEffect(() => {
    fetchSkills()
      .then(setSkills)
      .catch((e) =>
        toast.error(e instanceof Error ? e.message : "Impossible de charger les compétences"),
      );
  }, []);

  // Recherche avec délai (300 ms)
  useEffect(() => {
    const t = setTimeout(
      () => setFilters((f) => (f.search === searchInput ? f : { ...f, search: searchInput })),
      300,
    );
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    fetchMembers(filters)
      .then((result) => {
        if (!cancelled) setLoaded({ key: requestKey, members: result });
      })
      .catch((e) => {
        if (cancelled) return;
        toast.error(e instanceof Error ? e.message : "Chargement impossible");
        setLoaded({ key: requestKey, members: [] }); // sortir de l'état « chargement »
      });
    return () => {
      cancelled = true;
    };
  }, [filters, requestKey]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <Input
          className="w-full sm:w-72"
          placeholder="Rechercher par nom ou email"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <Select
          value={filters.skillId || ALL}
          onValueChange={(v) => setFilters((f) => ({ ...f, skillId: v === ALL ? "" : v }))}
        >
          <SelectTrigger className="w-56" aria-label="Filtrer par compétence">
            <SelectValue placeholder="Compétence" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Toutes les compétences</SelectItem>
            {skills.map((skill) => (
              <SelectItem key={skill.id} value={skill.id}>
                {skill.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Membre</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Pôle</TableHead>
              <TableHead>Compétences</TableHead>
              <TableHead>Disponibilité</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading &&
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((__, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!loading && members.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground h-24 text-center">
                  Aucun membre ne correspond à votre recherche.
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <div className="font-medium">
                      {member.firstName} {member.lastName}
                    </div>
                    <div className="text-muted-foreground text-xs">{member.email}</div>
                  </TableCell>
                  <TableCell>
                    {isRoleCode(member.role.code) ? (
                      <RoleBadge role={member.role.code} />
                    ) : (
                      member.role.label
                    )}
                  </TableCell>
                  <TableCell>{member.profile.pole ?? "—"}</TableCell>
                  <TableCell>
                    {member.profile.skills.length === 0 ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {member.profile.skills.map((skill) => (
                          <Badge
                            key={skill.skillId}
                            variant="secondary"
                            title={`Niveau ${skill.level} – ${skillLevelLabel(skill.level)}`}
                          >
                            {skill.name} · {skill.level}/4
                          </Badge>
                        ))}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {member.profile.weeklyHours} h / semaine
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => setEditing(member)}>
                      Modifier
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      <MemberProfileDialog
        member={editing}
        skills={skills}
        onClose={() => setEditing(null)}
        onSaved={reload}
      />
    </div>
  );
}
