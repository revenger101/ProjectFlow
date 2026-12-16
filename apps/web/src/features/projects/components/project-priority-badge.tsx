import { Priority } from '@projectflow/shared';
import { Badge } from '@/components/ui/badge';

export const PROJECT_PRIORITY_META: Record<
  Priority,
  { label: string; className: string }
> = {
  BASSE: { label: 'Basse', className: 'border-slate-300 text-slate-600' },
  MOYENNE: { label: 'Moyenne', className: 'border-blue-300 text-blue-700' },
  HAUTE: { label: 'Haute', className: 'border-amber-400 text-amber-800' },
  CRITIQUE: {
    label: 'Critique',
    className: 'border-rose-500 bg-rose-50 text-rose-700',
  },
};

export function ProjectPriorityBadge({ priority }: { priority: Priority }) {
  const meta = PROJECT_PRIORITY_META[priority] ?? {
    label: priority,
    className: '',
  };

  return (
    <Badge variant="outline" className={meta.className}>
      {meta.label}
    </Badge>
  );
}
