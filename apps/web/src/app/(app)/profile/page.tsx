import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PlaceholderCard } from "@/components/layout/placeholder-card";

// /profile
// Owner: Yassine – T-010 (US-013 Profil)

export const metadata: Metadata = { title: "Mon profil" };

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Mon profil" description="Nom, photo, mot de passe, mes projets et mes tâches." />
      <PlaceholderCard userStory="US-013 Profil" task="T-010" owner="Yassine" />
    </>
  );
}
