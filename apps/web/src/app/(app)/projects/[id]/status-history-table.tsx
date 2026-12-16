"use client";

import { useEffect, useState } from "react";
import type { ProjectStatus } from "@projectflow/shared";
import { fetchProjectStatusHistory } from "@/features/projects/api";
import { StatusBadge } from "@/components/layout/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function StatusHistoryTable({ projectId }: { projectId: string }) {
  const [rows, setRows] = useState<Array<{
    id: string;
    previousStatus: ProjectStatus;
    newStatus: ProjectStatus;
    comment?: string;
    createdAt: string;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjectStatusHistory(projectId)
      .then((data) => setRows(data))
      .finally(() => setLoading(false));
  }, [projectId]);

  if (loading) {
    return <div className="h-32 flex items-center justify-center text-muted-foreground">Chargement…</div>;
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border p-6 text-center text-muted-foreground">
        Aucun changement de statut pour le moment.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Ancien statut</TableHead>
          <TableHead>Nouveau statut</TableHead>
          <TableHead>Commentaire</TableHead>
          <TableHead className="text-right">Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>
              {row.previousStatus ? <StatusBadge status={row.previousStatus} /> : "—"}
            </TableCell>
            <TableCell>
              <StatusBadge status={row.newStatus} />
            </TableCell>
            <TableCell className="text-sm text-muted-foreground">
              {row.comment || "—"}
            </TableCell>
            <TableCell className="text-sm text-muted-foreground text-right">
              {new Date(row.createdAt).toLocaleString("fr-FR")}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
