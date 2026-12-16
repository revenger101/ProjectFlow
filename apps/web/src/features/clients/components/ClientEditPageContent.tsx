"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowLeft, Loader2, Save, Archive, RotateCcw } from "lucide-react";
import { getClient, updateClient, archiveClient, restoreClient } from "../api";
import { toast } from "sonner";
import type { Client } from "../types";

interface ClientEditPageContentProps {
  params: Promise<{ id: string }>;
}

export function ClientEditPageContent({ params }: ClientEditPageContentProps) {
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<Client>>({});
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [archivePending, setArchivePending] = useState(false);
  const [restorePending, setRestorePending] = useState(false);

  useEffect(() => {
    const loadClient = async () => {
      const { id } = await params;
      setIsLoading(true);
      setError(null);
      try {
        const data = await getClient(id);
        if (!data) {
          setError("Client introuvable");
        } else {
          setClient(data);
          setFormData(data);
        }
      } catch {
        setError("Erreur lors du chargement du client");
      } finally {
        setIsLoading(false);
      }
    };
    loadClient();
  }, [params]);

  const handleChange = (field: keyof Client, value: string) => {
    setFormData((prev: Partial<Client>) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!client) return;

    // Step 5: Validate email or phone is present
    const email = (formData.email ?? "").trim();
    const phone = (formData.phone ?? "").trim();
    if (!email && !phone) {
      toast.error("Au moins un email ou un téléphone est requis");
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateClient(client.id, formData);
      setClient(updated);
      setFormData(updated);
      toast.success("Client modifié avec succès");
    } catch {
      toast.error("Échec de la modification");
    } finally {
      setIsSaving(false);
    }
  };

  const handleArchiveConfirm = async () => {
    if (!client) return;
    setArchivePending(true);
    try {
      await archiveClient(client.id);
      toast.success(`Client « ${client.name} » archivé avec succès.`);
      router.refresh();
      router.push("/clients");
    } catch {
      toast.error("Échec de l'archivage");
    } finally {
      setArchivePending(false);
      setArchiveDialogOpen(false);
    }
  };

  const handleRestoreConfirm = async () => {
    if (!client) return;
    setRestorePending(true);
    try {
      await restoreClient(client.id);
      toast.success(`Client « ${client.name} » restauré avec succès.`);
      router.refresh();
      router.push("/clients");
    } catch {
      toast.error("Échec de la restauration");
    } finally {
      setRestorePending(false);
      setRestoreDialogOpen(false);
    }
  };

  if (isLoading) {
    return (
      <>
        <PageHeader title="Chargement..." description="Récupération du client en cours." />
        <div className="space-y-4 max-w-2xl">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </>
    );
  }

  if (error || !client) {
    return (
      <>
        <PageHeader title="Erreur" description={error ?? "Client introuvable"} />
        <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
          <p>{error ?? "Client introuvable"}</p>
          <Link href="/clients" className="mt-2 inline-block text-sm underline">
            Retour à la liste
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Modifier le client"
        description={`${client.name} • ${client.status === "ARCHIVED" ? "Archivé" : "Actif"}`}
        actions={
          <Link href="/clients">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
          </Link>
        }
      />
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
        <div className="rounded-lg border bg-card p-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Nom / Raison sociale *
              </label>
              <input
                id="name"
                type="text"
                value={formData.name ?? ""}
                onChange={(e) => handleChange("name", e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="type" className="text-sm font-medium">
                Type *
              </label>
              <select
                id="type"
                value={formData.type ?? ""}
                onChange={(e) => handleChange("type", e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              >
                <option value="">Sélectionner un type</option>
                <option value="ENTREPRISE">Entreprise</option>
                <option value="STARTUP">Startup</option>
                <option value="ASSOCIATION">Association</option>
                <option value="INSTITUTION">Institution</option>
                <option value="PARTICULIER">Particulier</option>
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="sector" className="text-sm font-medium">
                Secteur d&apos;activité
              </label>
              <input
                id="sector"
                type="text"
                value={formData.sector ?? ""}
                onChange={(e) => handleChange("sector", e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="address" className="text-sm font-medium">
                Adresse
              </label>
              <textarea
                id="address"
                value={formData.address ?? ""}
                onChange={(e) => handleChange("address", e.target.value)}
                rows={3}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="phone" className="text-sm font-medium">
                Téléphone
              </label>
              <input
                id="phone"
                type="tel"
                value={formData.phone ?? ""}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={formData.email ?? ""}
                onChange={(e) => handleChange("email", e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="commercialStatus" className="text-sm font-medium">
                Statut commercial *
              </label>
              <select
                id="commercialStatus"
                value={formData.commercialStatus ?? ""}
                onChange={(e) => handleChange("commercialStatus", e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              >
                <option value="">Sélectionner un statut</option>
                <option value="PROSPECT">Prospect</option>
                <option value="EN_NEGOCIATION">En négociation</option>
                <option value="CLIENT_ACTIF">Client actif</option>
                <option value="INACTIF">Inactif</option>
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="internalNotes" className="text-sm font-medium">
                Notes internes
              </label>
              <textarea
                id="internalNotes"
                value={formData.internalNotes ?? ""}
                onChange={(e) => handleChange("internalNotes", e.target.value)}
                rows={4}
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="mb-4 text-lg font-semibold">Actions de statut</h3>
            <div className="flex flex-wrap gap-3">
              {client.status === "ACTIVE" ? (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setArchiveDialogOpen(true)}
                  disabled={isSaving}
                >
                  <Archive className="mr-2 h-4 w-4" />
                  Archiver
                </Button>
              ) : (
                <Button type="button" variant="default" onClick={() => setRestoreDialogOpen(true)} disabled={isSaving}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Restaurer
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link href="/clients">
            <Button type="button" variant="outline">
              Annuler
            </Button>
          </Link>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enregistrement...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Enregistrer
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Archive Dialog */}
      <Dialog open={archiveDialogOpen} onOpenChange={setArchiveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Archiver le client</DialogTitle>
            <DialogDescription>
              Cela archivera le client « {client.name} ». Ses contacts et projets liés seront conservés.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setArchiveDialogOpen(false)} disabled={archivePending}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleArchiveConfirm} disabled={archivePending}>
              {archivePending ? "Archivage..." : "Confirmer l'archivage"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Restore Dialog */}
      <Dialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restaurer le client</DialogTitle>
            <DialogDescription>
              Cela restaurera le client « {client.name} » et le remettra au statut Actif.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRestoreDialogOpen(false)} disabled={restorePending}>
              Annuler
            </Button>
            <Button variant="default" onClick={handleRestoreConfirm} disabled={restorePending}>
              {restorePending ? "Restauration..." : "Confirmer la restauration"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
