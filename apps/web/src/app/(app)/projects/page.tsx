import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PlaceholderCard } from "@/components/layout/placeholder-card";

// /projects
// Owner: Bechir – T-019 (US-102 Liste des projets)

export const metadata: Metadata = { title: "Projets" };

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Projets" description="Liste des projets, filtrable par statut, client et priorité." />
      <PlaceholderCard userStory="US-102 Liste des projets" task="T-019" owner="Bechir" />
    </>
  );
}
