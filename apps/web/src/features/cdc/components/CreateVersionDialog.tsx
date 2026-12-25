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
import { Label } from "@/components/ui/label";
import { createCdcVersion } from "../api";
import type { CdcVersionDetail } from "../types";

const MAX_COMMENT_LENGTH = 500;

const TEXT = {
  trigger: "Créer une version",
  title: "Créer une nouvelle version",
  description:
    "Le contenu actuel du brouillon sera figé dans une nouvelle version numérotée automatiquement et consultable en lecture seule.",
  commentLabel: "Commentaire (optionnel)",
  commentPlaceholder: "Décrivez les évolutions de cette version…",
  cancel: "Annuler",
  confirm: "Créer la version",
  saving: "Création…",
  error: "Impossible de créer la version.",
} as const;

type Props = {
  cdcId: string;
  onBeforeCreate?: () => Promise<void>;
  onCreated: (version: CdcVersionDetail) => void;
};

export function CreateVersionDialog({ cdcId, onBeforeCreate, onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleOpenChange(nextOpen: boolean) {
    if (busy) return;
    setOpen(nextOpen);
    if (!nextOpen) {
      setError(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (onBeforeCreate) {
        await onBeforeCreate();
      }
      const trimmed = comment.trim();
      const version = await createCdcVersion(
        cdcId,
        trimmed ? { comment: trimmed } : {},
      );
      toast.success(`Version v${version.number} créée`);
      setComment("");
      setOpen(false);
      onCreated(version);
    } catch (err) {
      const message = err instanceof Error ? err.message : TEXT.error;
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        {TEXT.trigger}
      </Button>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>{TEXT.title}</DialogTitle>
              <DialogDescription>{TEXT.description}</DialogDescription>
            </DialogHeader>
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor="cdc-version-comment">{TEXT.commentLabel}</Label>
              <textarea
                id="cdc-version-comment"
                value={comment}
                maxLength={MAX_COMMENT_LENGTH}
                onChange={(e) => setComment(e.target.value)}
                placeholder={TEXT.commentPlaceholder}
                className="border-input bg-background placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 min-h-24 w-full resize-y rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]"
              />
              <span className="text-muted-foreground text-right text-xs">
                {comment.length}/{MAX_COMMENT_LENGTH}
              </span>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => handleOpenChange(false)}
              >
                {TEXT.cancel}
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? TEXT.saving : TEXT.confirm}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
