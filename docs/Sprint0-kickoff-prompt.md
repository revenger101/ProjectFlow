# Sprint 0 kickoff prompt for Claude Code

**How to use it:** create an empty folder `projectflow`, put `CLAUDE.md` inside, open Claude Code in that folder, and paste everything below the line. Claude Code will stop at each checkpoint so you can check before it continues.

This prompt covers the Sprint 0 technical tasks **T-001 to T-005** (US-001 to US-005). T-006 (class diagram) and T-007 (Figma mockups) are separate.

---

You are setting up the repository of **ProjectFlow**, the internal project of Sesame Junior Entreprise. Read `CLAUDE.md` first: it is the reference for the stack, the layout and the conventions. Your job is the **Sprint 0 foundation only**, so that 11 developers can start Sprint 1 on 21/12/2026 in parallel without merge conflicts. **Do not implement any Sprint 1 feature** (no login, users, roles, clients or projects logic): only create the empty structure they will fill.

Use the latest stable versions of every tool and library. Check the installed versions of Node.js (LTS), pnpm, Docker and the GitHub CLI first, and tell me if something is missing.

Work in the 8 steps below. At the end of each step, run the checks listed, show me the result, and **wait for my "OK" before the next step**.

## Step 1 – Monorepo

- `git init`, default branch `main`.
- pnpm workspaces: `apps/*`, `packages/*`.
- Root files: `package.json` with scripts `dev`, `build`, `lint`, `typecheck`, `test`, `format` running across workspaces; `.nvmrc`; `.editorconfig`; `.gitignore` (node_modules, .env, build outputs, coverage); Prettier config; shared base `tsconfig`.
- `packages/shared`: TypeScript package `@projectflow/shared` with an `src/index.ts` that exports nothing yet, plus a README saying that role codes (T-012) and project statuses (T-018) will be added there in Sprint 1. Both apps must be able to import it.
- Check: `pnpm install` works.

## Step 2 – Backend `apps/api` (US-003)

- NestJS app in TypeScript.
- Config: `@nestjs/config` with environment validation at startup (fail fast if a variable is missing).
- `main.ts`: global prefix `/api`; global ValidationPipe (`whitelist`, `forbidNonWhitelisted`, `transform`); CORS allowed for `WEB_URL`; Swagger at `/api/docs`.
- Prisma:
  - multi-file schema in `apps/api/prisma/schema/` (configure it as required by the installed Prisma version);
  - `base.prisma`: generator, datasource (PostgreSQL, `DATABASE_URL`) and one model `AuditLog` (id, action, entity, entityId, userId nullable, metadata Json nullable, createdAt) for the logging of sensitive actions required by §19.2;
  - empty domain files with a header comment naming the owner: `role.prisma` (Shamseddine, T-012), `user.prisma` (Meriem, T-011), `client.prisma` (Fatma, T-014 and Bechir, T-016), `project.prisma` (Mohamed, T-017 and Salmen, T-018);
  - global `PrismaModule` / `PrismaService`;
  - first migration `init`;
  - `prisma/seed.ts` wired to `prisma db seed`, doing nothing yet (Meriem adds the Super Admin in T-011).
- `GET /api/health` (public): returns `{ status: "ok", database: "up" }` after a `SELECT 1` through Prisma, and 503 if the database is down.
- Empty modules registered in `AppModule`, each with a `README.md` naming its owner and user story (see the ownership table in `CLAUDE.md`): `auth`, `users`, `roles`, `clients`, `contacts`, `projects`. Registering them now avoids conflicts on `app.module.ts`.
- `src/common/` with empty `decorators/`, `guards/`, `filters/` folders (keep them with a README explaining who adds what: `@Public` and JwtAuthGuard by Louay, `@Roles`, RolesGuard and `permissions.ts` by Rami).
- Tests: Jest unit config; e2e config using a separate test database; one e2e test for `/api/health`.
- Check: the API starts, `/api/health` answers, `/api/docs` opens, unit and e2e tests pass.

## Step 3 – Frontend `apps/web` (US-002)

- Next.js with App Router, TypeScript, Tailwind CSS, ESLint, `src/` directory.
- shadcn/ui initialised, with these components: button, input, label, form, card, dialog, table, badge, select, dropdown-menu, sonner (toasts), skeleton, separator, avatar.
- react-hook-form and zod installed.
- `NEXT_PUBLIC_API_URL` read from the environment.
- App shell in `app/(app)/layout.tsx`: left sidebar (Tableau de bord, Clients, Projets, Utilisateurs), header with an empty slot for the user menu (built by Mohamed Ali and Yassine in Sprint 1), responsive. UI text in French. Sober blue theme.
- Placeholder pages with the title, the user story and the owner as a comment: `(auth)/login` (Louay), `(app)/dashboard`, `(app)/clients` (Fares), `(app)/clients/new` (Fatma), `(app)/clients/[id]/edit` (Fares), `(app)/projects` (Bechir), `(app)/projects/new` (Mohamed), `(app)/projects/[id]` (Salmen), `(app)/admin/users` (Meriem), `(app)/profile` (Yassine), `403` (Rami).
- Empty folders with a README: `src/lib/` (api client and AuthProvider by Louay, T-008), `src/features/` (one folder per domain).
- Check: `pnpm --filter web dev` shows the shell and every page; `lint`, `typecheck` and `build` pass.

## Step 4 – Docker (US-004)

- `docker-compose.yml` with 3 services:
  - `db`: PostgreSQL, a volume and a healthcheck;
  - `api`: development Dockerfile with hot reload; it starts after `db` is healthy and applies migrations on start;
  - `web`: development Dockerfile with hot reload.
- `.env.example` documenting every variable with a comment: `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `WEB_URL`, `API_PORT`, `NEXT_PUBLIC_API_URL`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`.
- It must also be possible to run only `db` in Docker and the apps locally.
- Check: `docker compose up --build` starts the 3 services; the web app opens and `/api/health` answers from the browser.

## Step 5 – CI (US-005)

- `.github/workflows/ci.yml`, triggered on every pull request to `develop` and `main` and on push to `develop`.
- Steps: pnpm install with cache; lint; typecheck; API unit tests; API e2e tests with a PostgreSQL service container; build of `api` and `web`.
- The job must fail if any step fails, so that a red CI blocks the PR.
- Check: validate the workflow syntax, and run the same commands locally.

## Step 6 – GitHub files

- `.github/pull_request_template.md`, in French: user story link, summary, how to test, screenshots, and a checklist with the Definition of Done from `CLAUDE.md`.
- Issue templates, in French: "User Story" (story, acceptance criteria, points, sprint) and "Bug" (steps, expected, actual, severity).
- `README.md`, in French: what the project is, prerequisites, installation, starting with and without Docker, scripts, folder structure, Git workflow (branches, commits, PRs), link to the team space on Drive ("Gestion de Projet › 07 Espace équipe – Suivi des tâches").
- Check: show me the README.

## Step 7 – Git and GitHub (US-001)

- First commit on `main` (`chore: initialise ProjectFlow monorepo`), then create `develop` from `main`.
- Ask me for the GitHub organisation and repository name, then create the repository with `gh`, push `main` and `develop`, and set `develop` as the default branch.
- Branch protection on `main` and `develop` (with `gh api` if I am an admin; otherwise give me the exact settings to apply by hand): Pull Request required, 1 approval, CI status check required, branch up to date before merging, no force push, no deletion.
- Tag `v0.0.0`.

## Step 8 – Sprint 1 issues (optional, ask me first)

Create GitHub issues for the 12 Sprint 1 tasks, with the labels `sprint-1`, `must` and the epic (`E01`, `E02`, `E03`, `E10`), in a milestone "Sprint 1" (due 03/01/2027). Title format: `[US-010] Connexion (T-008)`. Body: the user story, the acceptance criteria and the member's name (I will assign GitHub users myself).

| Task  | US     | Title                     | Member      | Points | Acceptance criteria                                                                                |
| ----- | ------ | ------------------------- | ----------- | ------ | -------------------------------------------------------------------------------------------------- |
| T-008 | US-010 | Connexion                 | Louay       | 5      | Mot de passe haché, jeton JWT · Message clair en cas d'erreur                                      |
| T-009 | US-011 | Déconnexion               | Mohamed Ali | 1      | Session invalidée · Retour à la page de connexion                                                  |
| T-010 | US-013 | Profil                    | Yassine     | 2      | Modification du nom, de la photo et du mot de passe · Consultation de mes projets et tâches        |
| T-011 | US-020 | Gestion des utilisateurs  | Meriem      | 5      | Création avec rôle · Utilisateur désactivé ne peut plus se connecter                               |
| T-012 | US-021 | Attribution des rôles     | Shamseddine | 3      | 7 rôles : Super Admin, Team Lead, PM, Développeur, Designer, QA, Client · Changement de rôle tracé |
| T-013 | US-022 | Contrôle d'accès (RBAC)   | Rami        | 5      | Accès refusé (403) hors périmètre · Tests automatisés des permissions                              |
| T-014 | US-030 | Création d'un client      | Fatma       | 3      | Champs du §4.2 · Contrôle des champs obligatoires                                                  |
| T-015 | US-031 | Modification et archivage | Fares       | 2      | Archivage sans suppression des données liées · Liste filtrable par statut                          |
| T-016 | US-033 | Contacts du client        | Bechir      | 2      | Ajout, modification, suppression · Contact principal identifié                                     |
| T-017 | US-100 | Création d'un projet      | Mohamed     | 3      | Champs du §11.2 · Client obligatoire                                                               |
| T-018 | US-101 | Statut du projet          | Salmen      | 2      | Statuts du §11.3 · Historique des changements                                                      |
| T-019 | US-102 | Liste des projets         | Bechir      | 2      | Filtres statut, client, priorité · Accès limité à mes projets selon le rôle                        |

## Final report

When everything is done, give me:

1. the list of what was created, with the versions used;
2. the result of `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e` and `pnpm build`;
3. the result of `docker compose up --build` and of `GET /api/health`;
4. the GitHub settings I still have to apply by hand, if any.
