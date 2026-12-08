import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PlaceholderCard } from "@/components/layout/placeholder-card";

// /clients/new
// Owner: Fatma – T-014 (US-030 Création d'un client)

export const metadata: Metadata = { title: "Nouveau client" };

export default function ClientsNewPage() {
  return (
    <>
      <PageHeader title="Nouveau client" description="Création d’un client (champs du §4.2)." />
      <PlaceholderCard userStory="US-030 Création d'un client" task="T-014" owner="Fatma" />
    </>
  );
}
