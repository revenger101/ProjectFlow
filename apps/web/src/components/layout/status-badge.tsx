import type { ProjectStatus } from "@projectflow/shared";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_DETAILS: Record<ProjectStatus, { label: string; className: string }> = {
  PROPOSITION: {
    label: "Proposition",
    className: "border-sky-200 bg-sky-50 text-sky-700",
  },
  PREPARATION: {
    label: "Préparation",
    className: "border-violet-200 bg-violet-50 text-violet-700",
  },
  PLANIFICATION: {
    label: "Planification",
    className: "border-indigo-200 bg-indigo-50 text-indigo-700",
  },
  EN_DEVELOPPEMENT: {
    label: "En développement",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  EN_TEST: {
    label: "En test",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  EN_LIVRAISON: {
    label: "En livraison",
    className: "border-cyan-200 bg-cyan-50 text-cyan-700",
  },
  TERMINE: {
    label: "Terminé",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  SUSPENDU: {
    label: "Suspendu",
    className: "border-orange-200 bg-orange-50 text-orange-700",
  },
  ANNULE: {
    label: "Annulé",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

type StatusBadgeProps = {
  status: ProjectStatus;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const details = STATUS_DETAILS[status];

  return (
    <Badge variant="outline" className={cn(details.className, className)}>
      {details.label}
    </Badge>
  );
}
