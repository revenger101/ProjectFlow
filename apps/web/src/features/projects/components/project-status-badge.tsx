import { ProjectStatus } from '@projectflow/shared';
import { Badge } from '@/components/ui/badge';

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; className: string }
> = {
  PROPOSITION: {
    label: 'Proposition',
    className: 'bg-slate-100 text-slate-800 hover:bg-slate-100',
  },
  PREPARATION: {
    label: 'Préparation',
    className: 'bg-sky-100 text-sky-800 hover:bg-sky-100',
  },
  PLANIFICATION: {
    label: 'Planification',
    className: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-100',
  },
  EN_DEVELOPPEMENT: {
    label: 'En développement',
    className: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
  },
  EN_TEST: {
    label: 'En test',
    className: 'bg-amber-100 text-amber-800 hover:bg-amber-100',
  },
  EN_LIVRAISON: {
    label: 'En livraison',
    className: 'bg-purple-100 text-purple-800 hover:bg-purple-100',
  },
  TERMINE: {
    label: 'Terminé',
    className: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100',
  },
  SUSPENDU: {
    label: 'Suspendu',
    className: 'bg-orange-100 text-orange-800 hover:bg-orange-100',
  },
  ANNULE: {
    label: 'Annulé',
    className: 'bg-rose-100 text-rose-800 hover:bg-rose-100',
  },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const meta = PROJECT_STATUS_META[status] ?? {
    label: status,
    className: 'bg-muted text-foreground',
  };

  return (
    <Badge variant="secondary" className={meta.className}>
      {meta.label}
    </Badge>
  );
}
