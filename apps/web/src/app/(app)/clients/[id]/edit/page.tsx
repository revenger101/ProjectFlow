import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { PlaceholderCard } from "@/components/layout/placeholder-card";

// /clients/[id]/edit
// Owner: Fares – T-015 (US-031 Modification et archivage)

export const metadata: Metadata = { title: "Modifier le client" };

// Cache Components: the page is not async; params are awaited inside <Suspense>
// so that the rest of the page stays in the static shell.
export default function ClientsIdEditPage({ params }: PageProps<"/clients/[id]/edit">) {
  return (
    <>
      <PageHeader title="Modifier le client" description="Modification et archivage d’un client." />
      <Suspense fallback={<Skeleton className="h-6 w-40" />}>
        {params.then(({ id }) => (
          <Badge variant="outline">Identifiant : {id}</Badge>
        ))}
      </Suspense>
      <PlaceholderCard userStory="US-031 Modification et archivage" task="T-015" owner="Fares" />
    </>
  );
}
