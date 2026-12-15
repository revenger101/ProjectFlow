"use client";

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
import { setUserActive } from "../api";
import type { User } from "../types";

type Props = {
  user: User | null; // l'utilisateur à (dés)activer ; null = fermé
  onClose: () => void;
  onDone: () => void;
};

export function ToggleStatusDialog({ user, onClose, onDone }: Props) {
  const [loading, setLoading] = useState(false);
  if (!user) return null;

  const deactivating = user.isActive;
  const name = `${user.firstName} ${user.lastName}`;

  async function confirm() {
    if (!user) return;
    setLoading(true);
    try {
      await setUserActive(user.id, !deactivating);
      toast.success(deactivating ? "Utilisateur désactivé" : "Utilisateur activé");
      onClose();
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {deactivating ? `Désactiver ${name} ?` : `Activer ${name} ?`}
          </DialogTitle>
          <DialogDescription>
            {deactivating
              ? "Cet utilisateur ne pourra plus se connecter et ses sessions ouvertes seront fermées. Ses données sont conservées."
              : "Cet utilisateur pourra de nouveau se connecter."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant={deactivating ? "destructive" : "default"}
            onClick={confirm}
            disabled={loading}
          >
            {deactivating ? "Désactiver" : "Activer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
