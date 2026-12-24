import type { ReactNode } from "react";
import { RequirePermission } from "@/features/auth/require-permission";

export default function Layout({ children }: { children: ReactNode }) {
  return <RequirePermission permission="projects:create">{children}</RequirePermission>;
}