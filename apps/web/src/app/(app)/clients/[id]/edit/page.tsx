'use client';

import { useParams } from 'next/navigation';
import { ClientStatus, RoleCode } from '@projectflow/shared';
import { ClientContactsSection } from '@/features/contacts/components/client-contacts-section';
import { useAuth } from '@/lib/auth';

export default function ClientDetailIntegrationExample() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  // À remplacer par le statut réel chargé depuis le hook/service client (US-030/031)
  const clientStatus: ClientStatus = ClientStatus.ACTIVE;

  const canManageContacts =
    (user?.role === RoleCode.SUPER_ADMIN || user?.role === RoleCode.TEAM_LEAD) &&
    clientStatus === ClientStatus.ACTIVE;

  return (
    <div className="space-y-6">
      <ClientContactsSection clientId={id} canManage={canManageContacts} />
    </div>
  );
}
