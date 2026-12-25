import { Building2, FolderKanban, LayoutDashboard, Users, UsersRound, type LucideIcon } from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

/**
 * Main navigation of the app shell.
 * Sprint 1 (T-013, Rami): filter the items with <Can> according to the user's role.
 */
export const NAV_ITEMS: NavItem[] = [
  { title: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { title: "Clients", href: "/clients", icon: Building2 },
  { title: "Projets", href: "/projects", icon: FolderKanban },
  { title: "Équipe", href: "/team", icon: UsersRound },
  { title: "Utilisateurs", href: "/admin/users", icon: Users },
];
