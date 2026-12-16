'use client';

import { useCallback, useEffect, useState } from 'react';
import { contactsApi } from '../api/contacts.api';
import { ClientContactItem, ContactFormValues } from '../schemas/contact.schema';

export function useClientContacts(clientId: string) {
  const [contacts, setContacts] = useState<ClientContactItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await contactsApi.listByClient(clientId);
      setContacts(data);
    } catch {
      setError('Impossible de charger les contacts de ce client.');
    } finally {
      setIsLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveContact = useCallback(
    async (values: ContactFormValues, contactId?: string) => {
      if (contactId) {
        await contactsApi.update(clientId, contactId, values);
      } else {
        await contactsApi.create(clientId, values);
      }
      await refresh();
    },
    [clientId, refresh],
  );

  const setPrimaryContact = useCallback(
    async (contactId: string) => {
      await contactsApi.update(clientId, contactId, { isPrimary: true });
      await refresh();
    },
    [clientId, refresh],
  );

  const deleteContact = useCallback(
    async (contactId: string) => {
      await contactsApi.remove(clientId, contactId);
      await refresh();
    },
    [clientId, refresh],
  );

  return {
    contacts,
    isLoading,
    error,
    refresh,
    saveContact,
    setPrimaryContact,
    deleteContact,
  };
}
