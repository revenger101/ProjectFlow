# @projectflow/shared

Constantes et types TypeScript partagés entre `apps/api` et `apps/web`.

## Utilisation

```ts
import { ROLE_CODES, ROLE_LABELS, type RoleCode } from '@projectflow/shared';
```

Le paquet est compilé dans `dist/` (automatiquement après `pnpm install`, et en mode watch avec `pnpm dev`).

## Contenu prévu au Sprint 1

| Contenu                                                                         | Responsable                   | Tâche          |
| ------------------------------------------------------------------------------- | ----------------------------- | -------------- |
| Codes des rôles (Super Admin, Team Lead, PM, Développeur, Designer, QA, Client) | Shamseddine                   | T-012 (US-021) |
| Statuts de projet (§11.3)                                                       | Salmen                        | T-018 (US-101) |
| Types et statuts de client (`ClientType`, `ClientStatus`, `ClientDto`)          | Fatma                         | T-014 (US-030) |
| Types des DTO échangés entre l'API et le Web                                    | chaque responsable de domaine | —              |

Règle : aucune dépendance à NestJS, Prisma ou React dans ce paquet, uniquement du TypeScript pur.

Le paquet est un module ESM : dans `src/`, les imports relatifs prennent l'extension `.js` (`export * from './roles.js'`).
