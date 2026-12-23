"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/auth-provider";
import { usePermission } from "@/features/auth/can";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const can = usePermission();
  const router = useRouter();
  const allowed = can("users:manage");

  useEffect(() => {
    if (loading || allowed) return;
    router.replace(user ? "/403" : "/login");
  }, [loading, user, allowed, router]);

  return allowed ? <>{children}</> : null;
}
