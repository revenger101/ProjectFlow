'use client';

import { RotateCcw, Search } from 'lucide-react';
import { Priority, ProjectStatus } from '@projectflow/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PROJECT_PRIORITY_META } from './project-priority-badge';
import { PROJECT_STATUS_META } from './project-status-badge';

interface ProjectsFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: ProjectStatus | '';
  onStatusChange: (value: ProjectStatus | '') => void;
  priority: Priority | '';
  onPriorityChange: (value: Priority | '') => void;
  sortBy: 'updatedAt' | 'deadline' | 'name';
  onSortByChange: (value: 'updatedAt' | 'deadline' | 'name') => void;
  hasActiveFilters: boolean;
  onReset: () => void;
}

export function ProjectsFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  sortBy,
  onSortByChange,
  hasActiveFilters,
  onReset,
}: ProjectsFiltersProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Rechercher un projet ou un client..."
          className="pl-9"
          aria-label="Rechercher un projet ou un client"
        />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:w-auto">
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as ProjectStatus | '')}
          aria-label="Filtrer par statut"
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">Tous les statuts</option>
          {Object.values(ProjectStatus).map((st) => (
            <option key={st} value={st}>
              {PROJECT_STATUS_META[st].label}
            </option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value as Priority | '')}
          aria-label="Filtrer par priorité"
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">Toutes les priorités</option>
          {Object.values(Priority).map((pr) => (
            <option key={pr} value={pr}>
              {PROJECT_PRIORITY_META[pr].label}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) =>
            onSortByChange(e.target.value as 'updatedAt' | 'deadline' | 'name')
          }
          aria-label="Trier les projets"
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="updatedAt">Récemment modifiés</option>
          <option value="deadline">Échéance la plus proche</option>
          <option value="name">Nom (A → Z)</option>
        </select>
      </div>

      {hasActiveFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="shrink-0"
        >
          <RotateCcw className="mr-1.5 h-4 w-4" />
          Réinitialiser
        </Button>
      )}
    </div>
  );
}
