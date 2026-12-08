import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { PlaceholderCard } from "@/components/layout/placeholder-card";

// /projects/[id]
// Owner: Salmen – T-018 (US-101 Statut du projet)

export const metadata: Metadata = { title: "Détail du projet" };

// Cache Components: the page is not async; params are awaited inside <Suspense>
// so that the rest of the page stays in the static shell.
export default function ProjectsIdPage({ params }: PageProps<"/projects/[id]">) {
  return (
    <>
      <PageHeader title="Détail du projet" description="Informations, statut (§11.3) et historique des statuts." />
      <Suspense fallback={<Skeleton className="h-6 w-40" />}>
        {params.then(({ id }) => (
          <Badge variant="outline">Identifiant : {id}</Badge>
        ))}
      </Suspense>
      <PlaceholderCard userStory="US-101 Statut du projet" task="T-018" owner="Salmen" />
    </>
  );
}
