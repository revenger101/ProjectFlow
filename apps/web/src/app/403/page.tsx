import { ShieldX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

// /403
// Owner: Rami – T-013 (US-022 Contrôle d'accès RBAC)
// Shown when the user's role does not allow the requested page or action.

export const metadata: Metadata = { title: "Accès refusé" };

export default function ForbiddenPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <ShieldX className="text-destructive size-12" aria-hidden />
      <h1 className="text-2xl font-semibold">Accès refusé</h1>
      <p className="text-muted-foreground max-w-md text-sm">
        Vous n’avez pas les droits nécessaires pour accéder à cette page. Contactez un administrateur si vous pensez
        qu’il s’agit d’une erreur.
      </p>
      <Button asChild>
        <Link href="/dashboard">Retour au tableau de bord</Link>
      </Button>
    </main>
  );
}
