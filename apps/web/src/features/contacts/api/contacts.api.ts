import { apiClient } from '@/lib/api';
import { ClientContactItem, ContactFormValues } from '../schemas/contact.schema';

export const contactsApi = {
  listByClient: (clientId: string) =>
    apiClient.get<ClientContactItem[]>(`/clients/${clientId}/contacts`),

  create: (clientId: string, payload: ContactFormValues) =>
    apiClient.post<ClientContactItem>(`/clients/${clientId}/contacts`, payload),

  update: (
    clientId: string,
    contactId: string,
    payload: Partial<ContactFormValues>,
  ) =>
    apiClient.patch<ClientContactItem>(
      `/clients/${clientId}/contacts/${contactId}`,
      payload,
    ),

  remove: (clientId: string, contactId: string) =>
    apiClient.delete<{ deleted: boolean; id: string }>(
      `/clients/${clientId}/contacts/${contactId}`,
    ),
};
