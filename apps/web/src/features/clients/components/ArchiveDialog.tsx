"use client";

import { useState, isValidElement, cloneElement, type ReactElement } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ArchiveDialogProps {
  clientName: string;
  isArchived: boolean;
  onConfirm: () => Promise<void>;
  onCancel?: () => void;
  children: ReactElement<{ onClick?: () => void; disabled?: boolean }>;
}

export function ArchiveDialog({ clientName, isArchived, onConfirm, onCancel, children }: ArchiveDialogProps) {
  const [isPending, setIsPending] = useState(false);
  const [open, setOpen] = useState(false);

  const handleConfirm = async () => {
    setIsPending(true);
    try {
      await onConfirm();
    } finally {
      setIsPending(false);
      setOpen(false);
    }
  };

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    onCancel?.();
  };

  const actionLabel = isArchived ? "Restaurer" : "Archiver";
  const actionDescription = isArchived
    ? `Cela restaurera le client « ${clientName} » et le remettra au statut Actif.`
    : `Cela archivera le client « ${clientName} ». Ses contacts et projets liés seront conservés.`;

  // Clone the child to add onClick handler for opening dialog
  const trigger = isValidElement(children)
    ? cloneElement(children, {
        onClick: handleOpen,
        disabled: isPending || children.props.disabled === true,
      } as Record<string, unknown>)
    : children;

  return (
    <>
      {trigger}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{actionLabel} le client</DialogTitle>
            <DialogDescription>{actionDescription}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={handleClose} disabled={isPending}>
              Annuler
            </Button>
            <Button variant={isArchived ? "default" : "destructive"} onClick={handleConfirm} disabled={isPending}>
              Confirmer {actionLabel.toLowerCase()}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
