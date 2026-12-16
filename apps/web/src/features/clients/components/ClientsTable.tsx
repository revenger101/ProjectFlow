"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ClientStatusBadge } from "./ClientStatusBadge";
import { ArchiveDialog } from "./ArchiveDialog";
import { Edit, Archive, RotateCcw } from "lucide-react";
import type { ClientSummary } from "../types";
import { getClientTypeLabel, getCommercialStatusLabel } from "../types";

interface ClientsTableProps {
  clients: ClientSummary[];
  onEdit: (id: string) => void;
  onArchive: (id: string, name: string, isArchived: boolean) => Promise<void>;
  isArchiving?: string | null;
}

export function ClientsTable({ clients, onEdit, onArchive, isArchiving }: ClientsTableProps) {
  if (clients.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>Aucun client trouvé.</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="hidden md:table-cell">Secteur</TableHead>
              <TableHead>Statut commercial</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell className="font-medium">{client.name}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary">
                    {getClientTypeLabel(client.type)}
                  </span>
                </TableCell>
                <TableCell className="hidden md:table-cell">{client.sector ?? "—"}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary">
                    {getCommercialStatusLabel(client.commercialStatus)}
                  </span>
                </TableCell>
                <TableCell>
                  <ClientStatusBadge status={client.status} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(client.id)}
                      disabled={isArchiving === client.id}
                      title="Modifier"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <ArchiveDialog
                      clientName={client.name}
                      isArchived={client.status === "ARCHIVED"}
                      onConfirm={() => onArchive(client.id, client.name, client.status === "ARCHIVED")}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={isArchiving === client.id}
                        title={client.status === "ARCHIVED" ? "Restaurer" : "Archiver"}
                      >
                        {client.status === "ARCHIVED" ? (
                          <RotateCcw className="h-4 w-4 text-green-600" />
                        ) : (
                          <Archive className="h-4 w-4" />
                        )}
                      </Button>
                    </ArchiveDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {clients.length} client{clients.length > 1 ? "s" : ""} affiché{clients.length > 1 ? "s" : ""}
        </p>
      </div>
    </>
  );
}
