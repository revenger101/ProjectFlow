import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PlaceholderCard } from "@/components/layout/placeholder-card";

// /projects/new
// Owner: Mohamed – T-017 (US-100 Création d'un projet)

export const metadata: Metadata = { title: "Nouveau projet" };

export default function ProjectsNewPage() {
  return (
    <>
      <PageHeader title="Nouveau projet" description="Création d’un projet (champs du §11.2)." />
      <PlaceholderCard userStory="US-100 Création d'un projet" task="T-017" owner="Mohamed" />
    </>
  );
}
