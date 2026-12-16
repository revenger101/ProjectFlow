import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectContent } from "./project-content";
import { Skeleton } from "@/components/ui/skeleton";

// /projects/[id]
// Owner: Salmen – T-018 (US-101 Statut du projet)

export const metadata: Metadata = { title: "Détail du projet" };

export default function ProjectsIdPage({ params }: PageProps<"/projects/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-8 w-32" />}>
      {params.then(({ id }) => <ProjectContent projectId={id} />)}
    </Suspense>
  );
}
