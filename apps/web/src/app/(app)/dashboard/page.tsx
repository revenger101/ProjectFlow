import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PlaceholderCard } from "@/components/layout/placeholder-card";

// /dashboard
// Owner: à définir (Sprint 2)

export const metadata: Metadata = { title: "Tableau de bord" };

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Tableau de bord" description="Vue d'ensemble des projets de la Junior Entreprise." />
      <PlaceholderCard userStory="Tableaux de bord" task="—" owner="à définir" sprint="Sprint 2" />
    </>
  );
}
