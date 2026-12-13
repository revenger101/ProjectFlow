import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileWorkspace } from "@/features/users/components/profile-workspace";

// /profile
// Owner: Yassine – T-010 (US-013 Profil)

export const metadata: Metadata = { title: "Mon profil" };

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Mon profil" description="Nom, photo, mot de passe, mes projets et mes tâches." />
      <ProfileWorkspace />
    </div>
  );
}
