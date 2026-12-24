"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./auth-provider";
import { usePermission, type Permission } from "./can";

export function RequirePermission({ permission, children }: { permission: Permission; children: ReactNode }) {
  const { user, loading } = useAuth();
  const allowed = usePermission()(permission);
  const router = useRouter();

  useEffect(() => {
    if (loading || allowed) return;
    router.replace(user ? "/403" : "/login");
  }, [loading, user, allowed, router]);

  return allowed ? <>{children}</> : null;
}