import { Suspense } from "react";
import { Brand } from "./brand";
import { SidebarNav } from "./sidebar-nav";

/** Fixed left sidebar, visible from the `lg` breakpoint (see MobileNav below it). */
export function AppSidebar() {
  return (
    <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border hidden w-64 shrink-0 flex-col border-r lg:flex">
      <div className="flex h-16 items-center px-5">
        <Brand />
      </div>
      <div className="flex-1 px-3 py-4">
        <Suspense>
          <SidebarNav />
        </Suspense>
      </div>
      <p className="text-sidebar-foreground/50 px-5 py-4 text-xs">v0.0.0 · Sprint 0</p>
    </aside>
  );
}
