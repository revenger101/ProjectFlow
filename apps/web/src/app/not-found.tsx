import { FileQuestion } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <FileQuestion className="text-muted-foreground size-12" aria-hidden />
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <p className="text-muted-foreground max-w-md text-sm">La page demandée n’existe pas ou a été déplacée.</p>
      <Button asChild>
        <Link href="/dashboard">Retour au tableau de bord</Link>
      </Button>
    </main>
  );
}
