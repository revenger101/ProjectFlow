import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { TeamPage } from "@/features/members/components/TeamPage";

// /team
// Owner: Meriem – T-033 (US-090 Profil et compétences)

export const metadata: Metadata = { title: "Équipe" };

export default function TeamRoutePage() {
  return (
    <>
      <PageHeader
        title="Équipe"
        description="Membres, compétences et disponibilité par semaine."
      />
      <TeamPage />
    </>
  );
}
