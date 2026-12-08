# ProjectFlow

**ProjectFlow** est la plateforme interne de **Sesame Junior Entreprise (SJE)** pour gérer tout le cycle de vie de ses projets :
clients, projets, cahiers des charges (CDC), contrats, documents, équipe, backlog Scrum, sprints, Kanban et tableaux de bord.

|                           |                                                                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Product Owner / Team Lead | Hechmi IDOUDI                                                                                                                      |
| Version MVP               | **01/02/2027** – toutes les user stories « Must » (143 points)                                                                     |
| Sprints (2 semaines)      | Sprint 0 : 07/12 – 20/12/2026 · Sprint 1 : 21/12/2026 – 03/01/2027 · Sprint 2 : 04/01 – 17/01/2027 · Sprint 3 : 18/01 – 31/01/2027 |
| Espace équipe             | Drive › Gestion de Projet › **07 Espace équipe – Suivi des tâches** (fiches de tâches, tableau du sprint)                          |

---

## Sommaire

1. [Stack technique](#stack-technique)
2. [Prérequis](#prérequis)
3. [Installation](#installation)
4. [Démarrer le projet](#démarrer-le-projet)
5. [Scripts](#scripts)
6. [Structure du dépôt](#structure-du-dépôt)
7. [Workflow Git](#workflow-git)
8. [Definition of Done](#definition-of-done)
9. [Dépannage](#dépannage)

---

## Stack technique

| Couche                    | Technologies                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| Monorepo                  | pnpm workspaces                                                                                      |
| Frontend `apps/web`       | Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · react-hook-form + zod |
| Backend `apps/api`        | NestJS 12 · TypeScript · Prisma 7 · PostgreSQL 18 · Passport JWT · class-validator · Swagger         |
| Partagé `packages/shared` | Constantes et types TypeScript communs (codes des rôles, statuts, types des DTO)                     |
| Tests                     | Vitest (unitaires et e2e) · Supertest                                                                |
| Environnement local       | Docker Compose (db, api, web)                                                                        |
| CI                        | À mettre en place par l'équipe (GitHub Actions) – voir CONTRIBUTING.md § 9                           |

## Prérequis

| Outil                                                             | Version                             | Vérifier                 |
| ----------------------------------------------------------------- | ----------------------------------- | ------------------------ |
| [Node.js](https://nodejs.org/)                                    | **24 LTS** (≥ 24.15, voir `.nvmrc`) | `node -v`                |
| [pnpm](https://pnpm.io/installation)                              | **12**                              | `pnpm -v`                |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | récent, avec Docker Compose v2      | `docker compose version` |
| [Git](https://git-scm.com/)                                       | récent                              | `git --version`          |
| [GitHub CLI](https://cli.github.com/) _(facultatif)_              | récent                              | `gh --version`           |

Installer pnpm : `npm install --global pnpm@12`

Extensions VS Code recommandées : proposées automatiquement à l'ouverture du dossier (`.vscode/extensions.json`) – ESLint, Prettier, Prisma, Tailwind CSS.

## Installation

```bash
git clone https://github.com/revenger101/ProjectFlow.git
cd ProjectFlow
git checkout develop

pnpm install                 # installe tout le monorepo, compile packages/shared et génère le client Prisma
cp .env.example .env         # variables d'environnement locales (chaque variable est commentée)
```

> Ne jamais committer le fichier `.env`.

## Démarrer le projet

### Option A – Base de données dans Docker, applications en local (recommandé pour développer)

```bash
docker compose up -d db                      # PostgreSQL seul (crée aussi la base de test)
pnpm --filter api prisma migrate dev         # applique les migrations
pnpm --filter api prisma db seed             # données initiales (Super Admin à partir du Sprint 1)
pnpm dev                                     # api + web en mode watch
```

### Option B – Tout dans Docker

```bash
docker compose up --build                    # db + api + web avec rechargement à chaud
```

Les migrations sont appliquées automatiquement au démarrage du conteneur `api`.

### Adresses

| Service               | URL                                                                       |
| --------------------- | ------------------------------------------------------------------------- |
| Application web       | http://localhost:3000                                                     |
| API                   | http://localhost:3001/api                                                 |
| Santé de l'API        | http://localhost:3001/api/health → `{ "status": "ok", "database": "up" }` |
| Documentation Swagger | http://localhost:3001/api/docs                                            |
| Prisma Studio         | `pnpm --filter api db:studio`                                             |

## Scripts

À lancer depuis la racine du dépôt :

| Commande                            | Rôle                                          |
| ----------------------------------- | --------------------------------------------- |
| `pnpm dev`                          | Lance l'API et le web en mode watch           |
| `pnpm build`                        | Compile `shared`, `api` et `web`              |
| `pnpm lint`                         | ESLint sur tout le monorepo                   |
| `pnpm typecheck`                    | Vérification TypeScript                       |
| `pnpm test`                         | Tests unitaires                               |
| `pnpm test:e2e`                     | Tests e2e de l'API (base `DATABASE_URL_TEST`) |
| `pnpm format` / `pnpm format:check` | Formatage Prettier                            |

Prisma (dans `apps/api`) :

| Commande                                            | Rôle                               |
| --------------------------------------------------- | ---------------------------------- |
| `pnpm --filter api prisma migrate dev --name <nom>` | Crée et applique une migration     |
| `pnpm --filter api prisma migrate deploy`           | Applique les migrations existantes |
| `pnpm --filter api prisma db seed`                  | Exécute le seed                    |
| `pnpm --filter api prisma generate`                 | Régénère le client Prisma          |

Avant d'ouvrir une PR : `pnpm lint && pnpm typecheck && pnpm test && pnpm build`.

## Structure du dépôt

```
ProjectFlow/
├── apps/
│   ├── api/                         API NestJS
│   │   ├── prisma/
│   │   │   ├── schema/              schéma Prisma multi-fichiers, un fichier par domaine
│   │   │   ├── migrations/
│   │   │   └── seed.ts
│   │   ├── src/
│   │   │   ├── common/              guards, décorateurs, filtres, pipes partagés
│   │   │   ├── config/              validation des variables d'environnement
│   │   │   ├── prisma/              PrismaModule / PrismaService
│   │   │   ├── health/              GET /api/health
│   │   │   └── auth/ users/ roles/ clients/ contacts/ projects/   modules métier (Sprint 1)
│   │   └── test/                    tests e2e
│   └── web/                         Application Next.js
│       └── src/
│           ├── app/(auth)/login
│           ├── app/(app)/           dashboard, clients, projects, admin/users, profile
│           ├── components/ui/       shadcn/ui (généré, ne pas modifier à la main)
│           ├── components/layout/   sidebar, header, en-têtes de page
│           ├── features/<domaine>/  composants, hooks et appels API par domaine
│           └── lib/                 client API, authentification, utilitaires
├── packages/shared/                 constantes et types partagés
├── docker/                          scripts d'initialisation PostgreSQL
├── docs/                            documentation du projet
├── docker-compose.yml
├── .env.example
├── CLAUDE.md                        guide technique de référence (stack, conventions, responsabilités)
└── .github/                         modèles de PR et d'issues, CODEOWNERS, Dependabot
```

Chaque dossier de module contient un `README.md` qui indique son responsable et sa user story.

## Workflow Git

Les règles complètes sont dans [CONTRIBUTING.md](CONTRIBUTING.md). L'essentiel :

### Branches

| Branche                      | Rôle                                                               | Règle de l'équipe                        |
| ---------------------------- | ------------------------------------------------------------------ | ---------------------------------------- |
| `main`                       | Production : versions livrées à la fin de chaque sprint            | Jamais de push direct : PR + 1 relecture |
| `develop`                    | Intégration (recette) : branche par défaut, cible de toutes les PR | Jamais de push direct : PR + 1 relecture |
| `feature/US-xxx-description` | Une user story                                                     | —                                        |
| `fix/BUG-xxx-description`    | Correction d'un bug                                                | —                                        |
| `chore/description`          | Outillage, configuration, dépendances                              | —                                        |
| `release/sprint-N`           | Préparation de la livraison du sprint N (`develop` → `main`)       | —                                        |
| `hotfix/description`         | Correction urgente en production (depuis `main`)                   | —                                        |

Ces règles sont une convention d'équipe : elles ne sont pas imposées par GitHub (pas de protection de branche).

Les branches du Sprint 1 sont déjà créées à partir de `develop` (une par user story, voir CONTRIBUTING.md).

### Cycle d'une user story

```bash
git checkout develop && git pull
git checkout feature/US-030-creation-client     # ou : git checkout -b feature/US-xxx-description
# ... coder, tester ...
git add . && git commit -m "feat(clients): create client (US-030)"
git fetch origin && git rebase origin/develop   # avant toute migration Prisma
git push -u origin feature/US-030-creation-client
# ouvrir la PR vers develop : titre « [US-030] Création d'un client »
```

### Commits – [Conventional Commits](https://www.conventionalcommits.org/fr/)

`type(scope): description (US-xxx)` – types : `feat`, `fix`, `chore`, `docs`, `test`, `refactor`, `style`, `ci`, `perf`.

Exemples : `feat(clients): create client (US-030)` · `fix(auth): handle expired token (BUG-012)` · `test(projects): e2e for status change (US-101)`

### Pull Requests

- Titre : `[US-030] Création d'un client`, cible `develop`.
- La description suit le modèle (critères d'acceptation, comment tester, captures).
- 1 relecture approuvée, `pnpm lint`, `pnpm typecheck`, `pnpm test` et `pnpm build` verts, **personne ne merge sa propre PR**.
- Merge en **squash** pour garder un historique lisible.

## Definition of Done

- Code relu et mergé dans `develop` par Pull Request.
- Lint, typecheck, tests et build verts (en local ; en CI dès qu'elle sera en place).
- Tous les critères d'acceptation de la user story sont respectés.
- Routes protégées avec `@Roles` selon la matrice des permissions.
- Swagger et README mis à jour si nécessaire.
- Démontré à la Sprint Review et accepté par le Product Owner.

## Dépannage

| Problème                                              | Solution                                                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `Invalid environment variables` au démarrage de l'API | Le fichier `.env` manque ou est incomplet : `cp .env.example .env`                                            |
| `Can't reach database server at localhost:5432`       | Lancer la base : `docker compose up -d db`                                                                    |
| Le port 5432 est déjà utilisé                         | Un PostgreSQL local tourne déjà : l'arrêter, ou changer le port dans `docker-compose.yml` et `.env`           |
| Types Prisma introuvables (`../generated/prisma`)     | `pnpm --filter api prisma generate`                                                                           |
| La base de test `projectflow_test` n'existe pas       | Le volume existait avant le script d'init : `docker compose exec db createdb -U projectflow projectflow_test` |
| Conflit sur une migration                             | `git rebase origin/develop`, supprimer **votre** migration non mergée, relancer `prisma migrate dev`          |
| Repartir d'une base vide                              | `docker compose down -v` puis `docker compose up -d db` (supprime toutes les données locales)                 |
