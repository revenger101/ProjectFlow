"use client";

import * as React from "react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { updateProjectStatus } from "@/features/projects/api";
import type { ProjectStatus } from "@projectflow/shared";

type Props = {
  projectId: string;
  currentStatus: ProjectStatus;
  onDone: () => void;
};

const STATUSES: ProjectStatus[] = [
  "PROPOSITION",
  "PREPARATION",
  "PLANIFICATION",
  "EN_DEVELOPPEMENT",
  "EN_TEST",
  "EN_LIVRAISON",
  "TERMINE",
  "SUSPENDU",
  "ANNULE",
];

const STATUS_LABELS: Record<ProjectStatus, string> = {
  PROPOSITION: "Proposition",
  PREPARATION: "Préparation",
  PLANIFICATION: "Planification",
  EN_DEVELOPPEMENT: "En développement",
  EN_TEST: "En test",
  EN_LIVRAISON: "En livraison",
  TERMINE: "Terminé",
  SUSPENDU: "Suspendu",
  ANNULE: "Annulé",
};

const FINAL_STATUSES = new Set(["TERMINE", "ANNULE"]);

export function ChangeStatusDialog({ projectId, currentStatus, onDone }: Props) {
  const [open, setOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<ProjectStatus>(currentStatus);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const isFinal = FINAL_STATUSES.has(currentStatus);

  async function confirm() {
    setLoading(true);
    try {
      await updateProjectStatus(projectId, {
        status: newStatus,
        ...(comment.trim() ? { comment: comment.trim() } : {}),
      });
      toast.success("Statut mis à jour");
      await onDone();
      setOpen(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur lors du changement de statut");
    } finally {
      setLoading(false);
    }
  }

  if (isFinal) return null;

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Changer le statut
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Changer le statut du projet</DialogTitle>
            <DialogDescription>
              Sélectionnez le nouveau statut. TERMINÉ et ANNULÉ sont des statuts finaux.
            </DialogDescription>
          </DialogHeader>
          <Label>Nouveau statut</Label>
          <Select
            value={newStatus}
            onValueChange={(value) => setNewStatus(value as ProjectStatus)}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s} disabled={FINAL_STATUSES.has(s)}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label>Commentaire (optionnel)</Label>
          <textarea
            value={comment}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value)}
            placeholder="Préciser la raison du changement..."
            className="h-24 w-full border border-input rounded-lg bg-transparent px-2.5 py-1 text-base transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button onClick={confirm} disabled={loading}>
              {loading ? "Enregistrement…" : "Confirmer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
