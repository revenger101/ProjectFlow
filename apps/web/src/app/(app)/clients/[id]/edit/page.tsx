import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ClientEditPageContent } from "@/features/clients/components/ClientEditPageContent";

// /clients/[id]/edit
// Owner: Fares – T-015 (US-031 Modification et archivage)

export const metadata: Metadata = { title: "Modifier le client" };

// Cache Components: the page is not async; params are awaited inside <Suspense>
// so that the rest of the page stays in the static shell.
export default function ClientsIdEditPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <Suspense fallback={<PageHeader title="Chargement..." description="Récupération du client en cours." />}>
        {params.then((resolvedParams) => (
          <ClientEditPageContent params={Promise.resolve(resolvedParams)} />
        ))}
      </Suspense>
    </>
  );
}
