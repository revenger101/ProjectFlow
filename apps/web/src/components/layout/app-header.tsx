import { MobileNav } from "./mobile-nav";

export function AppHeader() {
  return (
    <header className="bg-card/80 sticky top-0 z-30 flex h-16 items-center gap-3 border-b px-4 backdrop-blur sm:px-6">
      <MobileNav />
      <div className="flex-1" />
      {/*
        User menu slot – Sprint 1:
        <UserMenu /> by Mohamed Ali (T-009, logout) and Yassine (T-010, profile link).
      */}
      <div id="user-menu-slot" className="flex items-center gap-2" />
    </header>
  );
}
