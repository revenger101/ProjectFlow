"use client";

import type { ReactNode } from "react";
import { PERMISSIONS } from "@projectflow/shared";
import { useAuth } from "./auth-provider";

export type Permission = keyof typeof PERMISSIONS;

export function usePermission() {
  const { user } = useAuth();
  return (permission: Permission) =>
    !!user && (PERMISSIONS[permission] as readonly string[]).includes(user.role);
}

export function Can({ permission, children }: { permission: Permission; children: ReactNode }) {
  const can = usePermission();
  return can(permission) ? <>{children}</> : null;
}