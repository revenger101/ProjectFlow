'use client';

import { useState } from 'react';
import { Mail, Pencil, Phone, Plus, Star, Trash2, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useClientContacts } from '../hooks/use-client-contacts';
import { ClientContactItem } from '../schemas/contact.schema';
import { ContactFormDialog } from './contact-form-dialog';

interface ClientContactsSectionProps {
  clientId: string;
  canManage: boolean;
}

export function ClientContactsSection({
  clientId,
  canManage,
}: ClientContactsSectionProps) {
  const {
    contacts,
    isLoading,
    error,
    refresh,
    saveContact,
    setPrimaryContact,
    deleteContact,
  } = useClientContacts(clientId);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingContact, setEditingContact] =
    useState<ClientContactItem | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleSetPrimary = async (contactId: string) => {
    setActionError(null);
    try {
      await setPrimaryContact(contactId);
    } catch {
      setActionError('Erreur lors du changement de contact principal.');
    }
  };

  const handleDelete = async (contact: ClientContactItem) => {
    const confirmed = window.confirm(
      `Supprimer le contact ${contact.firstName} ${contact.lastName} ?`,
    );
    if (!confirmed) return;

    setActionError(null);
    try {
      await deleteContact(contact.id);
    } catch {
      setActionError('Erreur lors de la suppression du contact.');
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-muted-foreground" />
          <CardTitle className="text-lg">
            Contacts ({contacts.length})
          </CardTitle>
        </div>

        {canManage && (
          <Button
            size="sm"
            onClick={() => {
              setEditingContact(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un contact
          </Button>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {actionError && (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {actionError}
          </div>
        )}

        {isLoading && (
          <div className="grid gap-3 sm:grid-cols-2" aria-busy="true">
            <div className="h-28 animate-pulse rounded-lg bg-muted" />
            <div className="h-28 animate-pulse rounded-lg bg-muted" />
          </div>
        )}

        {!isLoading && error && (
          <div
            role="alert"
            className="flex items-center justify-between rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
          >
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={refresh}>
              Réessayer
            </Button>
          </div>
        )}

        {!isLoading && !error && contacts.length === 0 && (
          <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
            Aucun contact enregistré pour ce client.
          </div>
        )}

        {!isLoading && !error && contacts.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="flex flex-col justify-between rounded-lg border p-4 transition-colors hover:bg-muted/30"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium leading-tight">
                        {contact.firstName} {contact.lastName}
                      </p>
                      {contact.jobTitle && (
                        <p className="text-xs text-muted-foreground">
                          {contact.jobTitle}
                        </p>
                      )}
                    </div>
                    {contact.isPrimary && (
                      <Badge variant="default" className="shrink-0">
                        Principal
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-1 pt-2 text-sm text-muted-foreground">
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex items-center gap-2 hover:text-foreground"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{contact.email}</span>
                    </a>
                    {contact.phone && (
                      <a
                        href={`tel:${contact.phone}`}
                        className="flex items-center gap-2 hover:text-foreground"
                      >
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        <span>{contact.phone}</span>
                      </a>
                    )}
                  </div>
                </div>

                {canManage && (
                  <div className="mt-4 flex items-center justify-end gap-1 border-t pt-2">
                    {!contact.isPrimary && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetPrimary(contact.id)}
                        title="Définir comme contact principal"
                        aria-label={`Définir ${contact.firstName} comme principal`}
                      >
                        <Star className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingContact(contact);
                        setDialogOpen(true);
                      }}
                      aria-label={`Modifier ${contact.firstName}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(contact)}
                      aria-label={`Supprimer ${contact.firstName}`}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <ContactFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialData={editingContact}
        onSave={saveContact}
      />
    </Card>
  );
}
