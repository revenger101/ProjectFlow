'use client';

import Link from 'next/link';
import { Calendar, FolderKanban, Plus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useProjectsList } from '../hooks/use-projects-list';
import { ProjectPriorityBadge } from './project-priority-badge';
import { ProjectStatusBadge } from './project-status-badge';
import { ProjectsFilters } from './projects-filters';

interface ProjectsListViewProps {
  canCreateProject: boolean;
}

const DATE_FORMATTER = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

function formatDate(iso: string | null): string {
  return iso ? DATE_FORMATTER.format(new Date(iso)) : '—';
}

export function ProjectsListView({ canCreateProject }: ProjectsListViewProps) {
  const {
    projects,
    search,
    setSearch,
    status,
    setStatus,
    priority,
    setPriority,
    sortBy,
    setSortBy,
    page,
    setPage,
    totalPages,
    total,
    isLoading,
    error,
    reload,
    resetFilters,
    hasActiveFilters,
  } = useProjectsList(12);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Projets</h1>
          <p className="text-sm text-muted-foreground">
            {total} projet{total > 1 ? 's' : ''} accessible{total > 1 ? 's' : ''}
          </p>
        </div>

        {canCreateProject && (
          <Button asChild>
            <Link href="/projects/new">
              <Plus className="mr-2 h-4 w-4" />
              Nouveau projet
            </Link>
          </Button>
        )}
      </div>

      <ProjectsFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        priority={priority}
        onPriorityChange={setPriority}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
      />

      {isLoading && (
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-14 animate-pulse rounded-md bg-muted" />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={reload}>
            Réessayer
          </Button>
        </div>
      )}

      {!isLoading && !error && projects.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <FolderKanban className="mb-3 h-10 w-10 text-muted-foreground" />
          <p className="font-medium">Aucun projet trouvé</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {hasActiveFilters
              ? 'Aucun projet ne correspond à vos critères de recherche.'
              : 'Aucun projet ne vous est encore attribué.'}
          </p>
          {hasActiveFilters && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={resetFilters}
            >
              Effacer les filtres
            </Button>
          )}
        </div>
      )}

      {!isLoading && !error && projects.length > 0 && (
        <>
          {/* Mobile-first : Cartes */}
          <div className="grid gap-3 md:hidden">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="block rounded-lg border p-4 transition-colors hover:bg-muted/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{project.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {project.client.name}
                    </p>
                  </div>
                  <ProjectStatusBadge status={project.status} />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <ProjectPriorityBadge priority={project.priority} />
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {project._count.members}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(project.deadline)}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Desktop : Tableau */}
          <div className="hidden rounded-md border md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Projet</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Priorité</TableHead>
                  <TableHead>Team Lead</TableHead>
                  <TableHead>Équipe</TableHead>
                  <TableHead>Échéance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/projects/${project.id}`}
                        className="hover:underline"
                      >
                        {project.name}
                      </Link>
                    </TableCell>
                    <TableCell>{project.client.name}</TableCell>
                    <TableCell>
                      <ProjectStatusBadge status={project.status} />
                    </TableCell>
                    <TableCell>
                      <ProjectPriorityBadge priority={project.priority} />
                    </TableCell>
                    <TableCell>
                      {project.teamLead
                        ? `${project.teamLead.firstName} ${project.teamLead.lastName}`
                        : '—'}
                    </TableCell>
                    <TableCell>{project._count.members} membre(s)</TableCell>
                    <TableCell>{formatDate(project.deadline)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-sm text-muted-foreground">
                Page {page} sur {totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Précédent
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
