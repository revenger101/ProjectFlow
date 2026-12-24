import { Building2, FolderKanban, LayoutDashboard, Users, type LucideIcon } from "lucide-react";
import type { Permission } from "@/features/auth/can";
export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  permission?: Permission;
};

/**
 * Main navigation of the app shell.
 * Sprint 1 (T-013, Rami): filter the items with <Can> according to the user's role.
 */
export const NAV_ITEMS: NavItem[] = [
  { title: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { title: "Clients", href: "/clients", icon: Building2, permission: "clients:manage" },
  { title: "Projets", href: "/projects", icon: FolderKanban },
  { title: "Utilisateurs", href: "/admin/users", icon: Users, permission: "users:manage" },
];
