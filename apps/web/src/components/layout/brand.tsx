import Link from "next/link";
import { cn } from "@/lib/utils";

export function Brand({ className }: { className?: string }) {
  return (
    <Link href="/dashboard" className={cn("flex items-center gap-2.5 font-semibold", className)}>
      <span className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-md text-sm font-bold">
        PF
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm">ProjectFlow</span>
        <span className="text-[11px] font-normal opacity-70">Sesame Junior Entreprise</span>
      </span>
    </Link>
  );
}
