import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PlaceholderCard } from "@/components/layout/placeholder-card";

// /clients
// Owner: Fares – T-015 (US-031 Modification et archivage)

export const metadata: Metadata = { title: "Clients" };

export default function ClientsPage() {
  return (
    <>
      <PageHeader title="Clients" description="Liste des clients, filtrable par statut." />
      <PlaceholderCard userStory="US-031 Modification et archivage" task="T-015" owner="Fares" />
    </>
  );
}
