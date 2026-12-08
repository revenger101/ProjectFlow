# ProjectFlow – guide for Claude Code

ProjectFlow is the internal project of **Sesame Junior Entreprise (SJE)**: a web platform that manages the full lifecycle of SJE projects (clients, projects, specifications (CDC), contracts, documents, team, Scrum backlog, sprints, Kanban, dashboards).

- Product Owner / Team Lead: **Hechmi IDOUDI**
- MVP release: **01/02/2027** (all "Must" user stories, 143 points)
- Sprints (2 weeks): Sprint 0 07/12–20/12/2026 · Sprint 1 21/12/2026–03/01/2027 · Sprint 2 04/01–17/01/2027 · Sprint 3 18/01–31/01/2027
- Functional reference: CDC sections are quoted as `§x.y` in user stories (e.g. §4.2 = client fields, §11.2 = project fields, §11.3 = project statuses).

## Stack

| Layer                    | Technology                                                                           |
| ------------------------ | ------------------------------------------------------------------------------------ |
| Monorepo                 | pnpm workspaces                                                                      |
| Frontend `apps/web`      | Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui · react-hook-form + zod |
| Backend `apps/api`       | NestJS · TypeScript · Prisma · PostgreSQL · Passport JWT · class-validator · Swagger |
| Shared `packages/shared` | TypeScript constants and types used by both apps (role codes, statuses, DTO types)   |
| Local environment        | Docker Compose (db, api, web)                                                        |
| CI                       | GitHub Actions (lint, typecheck, tests, build) – to be set up by the team            |

## Repository layout

```
projectflow/
├── apps/
│   ├── api/                      NestJS
│   │   ├── prisma/
│   │   │   ├── schema/           multi-file Prisma schema, one file per domain
│   │   │   │   ├── base.prisma   generator + datasource + AuditLog
│   │   │   │   ├── role.prisma   owner: Shamseddine (T-012)
│   │   │   │   ├── user.prisma   owner: Meriem (T-011)
│   │   │   │   ├── client.prisma owner: Fatma (T-014), contacts: Bechir (T-016)
│   │   │   │   └── project.prisma owner: Mohamed (T-017), status: Salmen (T-018)
│   │   │   ├── migrations/
│   │   │   └── seed.ts
│   │   ├── src/
│   │   │   ├── common/           guards, decorators, filters, pipes (shared)
│   │   │   ├── prisma/           PrismaModule / PrismaService
│   │   │   ├── health/           GET /api/health
│   │   │   ├── auth/  users/  roles/  clients/  contacts/  projects/
│   │   │   └── main.ts
│   │   └── test/                 e2e tests
│   └── web/                      Next.js
│       └── src/
│           ├── app/(auth)/login
│           ├── app/(app)/dashboard | clients | projects | admin/users | profile
│           ├── components/ui     shadcn/ui (generated, do not edit by hand)
│           ├── components/layout sidebar, header, user menu
│           ├── features/<domain> feature components, hooks, api calls
│           └── lib/              api client, auth, utils
├── packages/shared/src/          constants and types
├── docker-compose.yml
├── .env.example
└── .github/                      PR template, issue templates (CI workflow to be added by the team)
```

## Commands

```bash
pnpm install
cp .env.example .env
docker compose up -d db                 # PostgreSQL only
pnpm --filter api prisma migrate dev    # apply migrations
pnpm --filter api prisma db seed        # seed data (Super Admin from Sprint 1)
pnpm dev                                # api + web in watch mode
docker compose up --build               # everything in Docker
pnpm lint | pnpm typecheck | pnpm test | pnpm build
pnpm --filter api test:e2e
```

## Conventions

**Git**

- `main` = production, `develop` = integration (recette). Team rules (not enforced by GitHub branch protection): Pull Request only, 1 approval, checks green, nobody merges their own PR.
- Branches: `feature/US-xxx-short-description`, `fix/BUG-xxx`, `chore/description`.
- Commits: Conventional Commits, e.g. `feat(clients): create client (US-030)`.
- PR title: `[US-030] Création d'un client`; the PR description lists the acceptance criteria and how to test.

**API**

- Global prefix `/api`; REST; plural resources (`/clients`, `/projects/:id/status`).
- Every input goes through a DTO validated with class-validator (`whitelist`, `forbidNonWhitelisted`, `transform`).
- Every route is protected by default (JWT). Public routes use `@Public()`. From Sprint 1, every protected route declares `@Roles(...)` according to the permission matrix in `apps/api/src/common/permissions.ts` (owner: Rami, T-013).
- Errors: NestJS standard format `{ statusCode, message, error }`; messages shown to users are in French.
- Swagger is available at `/api/docs`: document every DTO and route.

**Database (Prisma)**

- One `.prisma` file per domain in `prisma/schema/`. Edit only the file of your domain; changes to another file must be agreed with its owner.
- One migration per PR. **Rebase on `develop` before running `prisma migrate dev`**. Never edit a migration that is already merged.
- Model names in English, PascalCase; enums in UPPER_SNAKE_CASE.

**Frontend**

- UI text in French; code and identifiers in English.
- All HTTP calls go through `src/lib/api` (owner: Louay, T-008). Never call `fetch` directly from a page.
- Forms: react-hook-form + zod; one error message under each invalid field.
- Use shadcn/ui components; add new ones with the shadcn CLI.
- Shared components: `StatusBadge` (Salmen, T-018), `RoleBadge` (Shamseddine, T-012), `UserMenu` (Mohamed Ali, T-009 + Yassine, T-010).

**Tests**

- API unit tests next to the file (`*.spec.ts`), e2e tests in `apps/api/test/` (supertest, test database).
- Each user story ships with the tests listed in its task sheet.

## Sprint 1 ownership

| Task  | Member      | User story                       | Main areas                                                                                      |
| ----- | ----------- | -------------------------------- | ----------------------------------------------------------------------------------------------- |
| T-008 | Louay       | US-010 Connexion                 | `auth/`, JwtAuthGuard, `@Public()`, `web/src/lib/api`, AuthProvider, `/login`                   |
| T-009 | Mohamed Ali | US-011 Déconnexion               | `POST /auth/logout`, tokenVersion check, 401 interceptor, UserMenu                              |
| T-010 | Yassine     | US-013 Profil                    | `users/me*` routes, `/profile`                                                                  |
| T-011 | Meriem      | US-020 Gestion des utilisateurs  | `user.prisma`, `users/`, seed Super Admin, `/admin/users`                                       |
| T-012 | Shamseddine | US-021 Attribution des rôles     | `role.prisma`, `roles/`, role codes in `packages/shared`, RoleBadge                             |
| T-013 | Rami        | US-022 RBAC                      | `@Roles`, RolesGuard, `common/permissions.ts`, `<Can>`, `/403`, permission tests                |
| T-014 | Fatma       | US-030 Création d'un client      | `client.prisma` (Client), `clients/` create, ClientForm, `/clients/new`                         |
| T-015 | Fares       | US-031 Modification et archivage | `clients/` update, archive, list, `/clients`, `/clients/[id]/edit`                              |
| T-016 | Bechir      | US-033 Contacts du client        | ClientContact model, `contacts/`                                                                |
| T-017 | Mohamed     | US-100 Création d'un projet      | `project.prisma` (Project, ProjectMember), `projects/` create, `/projects/new`                  |
| T-018 | Salmen      | US-101 Statut du projet          | ProjectStatus enum in `packages/shared` + Prisma, status history, `/projects/[id]`, StatusBadge |
| T-019 | Bechir      | US-102 Liste des projets         | `GET /projects` with filters and visibility, `/projects`                                        |

Foundations to merge early: role model (22/12), user, client and project models (23/12), JwtAuthGuard + api client + AuthProvider + `@Roles` (24/12).

Detailed task sheets and the sprint board: Drive › Gestion de Projet › **07 Espace équipe – Suivi des tâches**.

## Definition of Done

- Code reviewed and merged into `develop` by Pull Request.
- Lint, typecheck, tests and build green (locally; in CI once the team has set it up).
- All acceptance criteria of the user story are met.
- Routes protected with `@Roles` according to the permission matrix.
- Swagger and README updated when needed.
- Demonstrated at the Sprint Review and accepted by the Product Owner.

## Rules for Claude Code

1. Before coding, read this file and the member's task sheet. Stay strictly within the user story's scope; do not implement other user stories.
2. Do not modify files owned by another task unless the change is small, necessary and explained in the PR description.
3. Do not add a dependency without saying why in the PR description.
4. Never commit `.env` or secrets.
5. Before declaring a task finished, run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`, and fix every error.
6. When something in the task sheet is ambiguous, ask the developer instead of guessing.
