"use client";

import { Badge } from "@/components/ui/badge";
import type { ClientLifecycleStatus } from "../types";
import { getLifecycleStatusLabel } from "../types";

interface StatusBadgeProps {
  status: ClientLifecycleStatus;
  className?: string;
}

export function ClientStatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge variant={status === "ACTIVE" ? "default" : "secondary"} className={className}>
      {getLifecycleStatusLabel(status)}
    </Badge>
  );
}
