import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PlaceholderCard } from "@/components/layout/placeholder-card";

// /admin/users
// Owner: Meriem – T-011 (US-020 Gestion des utilisateurs)

export const metadata: Metadata = { title: "Utilisateurs" };

export default function AdminUsersPage() {
  return (
    <>
      <PageHeader title="Utilisateurs" description="Gestion des comptes et des rôles." />
      <PlaceholderCard userStory="US-020 Gestion des utilisateurs" task="T-011" owner="Meriem" />
    </>
  );
}
