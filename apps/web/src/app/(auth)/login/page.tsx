import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// /login
// Owner: Louay – T-008 (US-010 Connexion)
// Sprint 1: login form (react-hook-form + zod), call POST /auth/login through src/lib/api,
// store the session in the AuthProvider, show a clear error message on failure.

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <div className="bg-primary text-primary-foreground mx-auto mb-2 flex size-10 items-center justify-center rounded-lg font-bold">
          PF
        </div>
        <CardTitle className="text-xl">Connexion à ProjectFlow</CardTitle>
        <CardDescription>Sesame Junior Entreprise</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-3 text-center">
        <p className="text-muted-foreground text-sm">Le formulaire de connexion sera réalisé au Sprint 1.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Badge variant="secondary">US-010 Connexion</Badge>
          <Badge variant="outline">T-008 · Louay</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
