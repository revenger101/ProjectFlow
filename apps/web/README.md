# apps/web – ProjectFlow (Next.js)

Frontend de ProjectFlow : Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · react-hook-form + zod.

Voir le [README principal](../../README.md) pour l'installation et [CONTRIBUTING.md](../../CONTRIBUTING.md) pour les conventions.

| Commande                                              | Rôle                                               |
| ----------------------------------------------------- | -------------------------------------------------- |
| `pnpm --filter web dev`                               | Serveur de développement sur http://localhost:3000 |
| `pnpm --filter web build`                             | Build de production                                |
| `pnpm --filter web lint`                              | ESLint                                             |
| `pnpm --filter web typecheck`                         | Vérification TypeScript                            |
| `pnpm --filter web dlx shadcn@latest add <composant>` | Ajouter un composant shadcn/ui                     |

Les composants de `src/components/ui` sont générés par shadcn : ne pas les modifier à la main.
