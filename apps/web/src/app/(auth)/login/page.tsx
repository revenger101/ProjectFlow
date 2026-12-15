import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/login-form";

// /login
// Owner: Louay - T-008 (US-010 Connexion)

export const metadata: Metadata = { title: "Connexion" };

const stages = [
  { label: "Devis valid\u00e9", state: "done" },
  { label: "En r\u00e9alisation", state: "active" },
  { label: "Livr\u00e9 au client", state: "todo" },
] as const;

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="bg-sidebar hidden flex-col justify-between p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-white/15 font-bold">
            PF
          </div>
          <span className="text-lg font-semibold">ProjectFlow</span>
        </div>

        <div className="max-w-md">
          <h1 className="text-4xl leading-tight font-semibold tracking-tight text-balance">
            Chaque projet, du devis &agrave; la livraison.
          </h1>
          <p className="mt-4 text-white/70">
            Suivez l&apos;avancement, les clients et l&apos;&eacute;quipe au m&ecirc;me endroit.
          </p>

          <ol className="mt-12 flex flex-col">
            {stages.map((stage, i) => (
              <li key={stage.label} className="relative flex items-center gap-4 pb-8 last:pb-0">
                {i < stages.length - 1 && (
                  <span aria-hidden className="absolute top-4 left-[7px] h-full w-px bg-white/25" />
                )}
                <span
                  className={
                    "relative size-4 shrink-0 rounded-full border-2 " +
                    (stage.state === "done"
                      ? "border-white bg-white"
                      : stage.state === "active"
                        ? "border-white ring-4 ring-white/20"
                        : "border-white/40")
                  }
                />
                <span className={stage.state === "todo" ? "text-white/50" : "text-white"}>
                  {stage.label}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <p className="text-sm text-white/60">Sesame Junior Entreprise</p>
      </aside>

      <main className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-lg font-bold">
              PF
            </div>
            <span className="text-lg font-semibold">ProjectFlow</span>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight">Connexion</h2>
          <p className="text-muted-foreground mt-2 mb-8 text-sm">
            Entrez votre email et votre mot de passe pour acc&eacute;der &agrave; votre espace.
          </p>

          <LoginForm />
        </div>
      </main>
    </div>
  );
}

