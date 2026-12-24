"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/layout/status-badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchProject } from "@/features/projects/api";
import { Can } from "@/features/auth/can";
import { ChangeStatusDialog } from "./change-status-dialog";
import { StatusHistoryTable } from "./status-history-table";

export function ProjectContent({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Awaited<ReturnType<typeof fetchProject>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [historyKey, setHistoryKey] = useState(0);

  useEffect(() => {
    fetchProject(projectId)
      .then((p) => {
        setProject(p);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [projectId]);

  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <PageHeader title="Détail du projet" description="Chargement…" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-4 w-48" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        <PageHeader title="Détail du projet" description="Projet introuvable." />
        Projet introuvable.
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <PageHeader
        title="Détail du projet"
        description="Informations, statut (§11.3) et historique des changements de statut."
      />
      <Card>
        <CardHeader>
          <CardTitle>{project.name}</CardTitle>
          <CardDescription>{project.client.name}</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Client</span>
            <span className="font-medium">{project.client.name}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Team Lead</span>
            <span className="font-medium">
              {project.teamLead.firstName} {project.teamLead.lastName}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Priorité</span>
            <span className="font-medium capitalize">{project.priority}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Statut</span>
            <StatusBadge status={project.status} />
          </div>
          {project.startDate && (
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Date de début</span>
              <span className="font-medium">{new Date(project.startDate).toLocaleDateString("fr-FR")}</span>
            </div>
          )}
          {project.deadline && (
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Deadline</span>
              <span className="font-medium">{new Date(project.deadline).toLocaleDateString("fr-FR")}</span>
            </div>
          )}
          {project.budget !== null && (
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Budget</span>
              <span className="font-medium">{project.budget.toLocaleString("fr-FR")} DT</span>
            </div>
          )}
          {project.gitUrl && (
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Dépôt Git</span>
              <span className="font-medium text-sm break-all">{project.gitUrl}</span>
            </div>
          )}
        </CardContent>
                <CardFooter className="flex items-center gap-2">
          <Can permission="projects:status">
            <ChangeStatusDialog
              projectId={project.id}
              currentStatus={project.status}
              onDone={async () => {
                const updated = await fetchProject(projectId);
                setProject(updated);
                setHistoryKey((k) => k + 1);
              }}
            />
          </Can>
        </CardFooter>
      </Card>

      <Can permission="projects:status">
        <Card>
          <CardHeader>
            <CardTitle>Historique des statuts</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusHistoryTable key={historyKey} projectId={project.id} />
          </CardContent>
        </Card>
      </Can>
    </div>
  );
}
