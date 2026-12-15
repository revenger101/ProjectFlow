import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CreateProjectForm } from "@/features/projects/components/CreateProjectForm";

// /projects/new
// Owner: Mohamed – T-017 (US-100 Création d'un projet)

export const metadata: Metadata = { title: "Nouveau projet" };

export default function ProjectsNewPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Nouveau projet"
        description="Création d’un projet associé à un client actif (champs du §11.2)."
      />
      <CreateProjectForm />
    </div>
  );
}
