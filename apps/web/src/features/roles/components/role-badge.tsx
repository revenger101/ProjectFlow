import { ROLE_LABELS, type RoleCode } from "@projectflow/shared";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** One colour per role, readable in light and dark mode. */
const ROLE_BADGE_CLASSES: Record<RoleCode, string> = {
  SUPER_ADMIN: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  TEAM_LEAD:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300",
  PROJECT_MANAGER: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300",
  DEVELOPER:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  DESIGNER: "border-pink-200 bg-pink-50 text-pink-700 dark:border-pink-900 dark:bg-pink-950 dark:text-pink-300",
  QA: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  CLIENT: "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300",
};

type RoleBadgeProps = {
  role: RoleCode;
  className?: string;
};

/**
 * Badge showing a user's role (T-012). Shared component: import it from
 * `@/features/roles/components/role-badge` (users list, profile, user menu...).
 */
export function RoleBadge({ role, className }: RoleBadgeProps) {
  return (
    <Badge variant="outline" data-role={role} className={cn(ROLE_BADGE_CLASSES[role], className)}>
      {ROLE_LABELS[role]}
    </Badge>
  );
}
