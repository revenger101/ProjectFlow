# Contribuer à ProjectFlow

Ce guide décrit comment l'équipe travaille sur le dépôt. Les conventions techniques (API, frontend, tests) sont au [§ 10](#10-conventions-techniques).

## 1. Organisation par sprints

| Sprint   | Dates                   | Milestone GitHub | Livraison                  |
| -------- | ----------------------- | ---------------- | -------------------------- |
| Sprint 0 | 07/12 – 20/12/2026      | Sprint 0         | `v0.0.0` – socle technique |
| Sprint 1 | 21/12/2026 – 03/01/2027 | Sprint 1         | `v0.1.0`                   |
| Sprint 2 | 04/01 – 17/01/2027      | Sprint 2         | `v0.2.0`                   |
| Sprint 3 | 18/01 – 31/01/2027      | Sprint 3         | `v0.3.0`                   |
| MVP      | 01/02/2027              | —                | `v1.0.0`                   |

- Chaque tâche du sprint = **une issue** (modèle « User Story »), avec les labels `sprint-N`, la priorité (`must`, `should`, `could`) et l'épopée (`E01`…), dans le milestone du sprint.
- Chaque issue = **une branche** = **une Pull Request** vers `develop`.

## 2. Branches

```
main ─────────●──────────────────────────●────────────  (v0.0.0)        (v0.1.0)
               \                        /
develop ────────●────●──────●──────●───●──────────────  intégration
                 \  /        \    /
feature/US-xxx    ●●          ●●●●                      une user story
```

| Préfixe                      | Créée depuis | Mergée dans                      | Exemple                          |
| ---------------------------- | ------------ | -------------------------------- | -------------------------------- |
| `feature/US-xxx-description` | `develop`    | `develop`                        | `feature/US-030-creation-client` |
| `fix/BUG-xxx-description`    | `develop`    | `develop`                        | `fix/BUG-012-token-expire`       |
| `chore/description`          | `develop`    | `develop`                        | `chore/update-dependencies`      |
| `release/sprint-N`           | `develop`    | `main` (puis `main` → `develop`) | `release/sprint-1`               |
| `hotfix/description`         | `main`       | `main` et `develop`              | `hotfix/login-crash`             |

Noms de branches : minuscules, sans accents, mots séparés par des tirets.

### Branches du Sprint 1 (déjà créées)

| Branche                                        | Tâche | Responsable |
| ---------------------------------------------- | ----- | ----------- |
| `feature/US-010-connexion`                     | T-008 | Louay       |
| `feature/US-011-deconnexion`                   | T-009 | Mohamed Ali |
| `feature/US-013-profil`                        | T-010 | Yassine     |
| `feature/US-020-gestion-utilisateurs`          | T-011 | Meriem      |
| `feature/US-021-attribution-roles`             | T-012 | Shamseddine |
| `feature/US-022-rbac`                          | T-013 | Rami        |
| `feature/US-030-creation-client`               | T-014 | Fatma       |
| `feature/US-031-modification-archivage-client` | T-015 | Fares       |
| `feature/US-033-contacts-client`               | T-016 | Bechir      |
| `feature/US-100-creation-projet`               | T-017 | Mohamed     |
| `feature/US-101-statut-projet`                 | T-018 | Salmen      |
| `feature/US-102-liste-projets`                 | T-019 | Bechir      |

**Fondations à merger en priorité** (les autres tâches en dépendent) : modèle des rôles (22/12), modèles user, client et project (23/12),
JwtAuthGuard + client API + AuthProvider + `@Roles` (24/12). Rebaser régulièrement sa branche sur `develop` pour les récupérer.

## 3. Au quotidien

```bash
# Récupérer sa branche
git fetch origin
git checkout feature/US-030-creation-client

# Se remettre à jour avec develop (à faire souvent, et toujours avant une migration Prisma)
git fetch origin
git rebase origin/develop
git push --force-with-lease          # uniquement sur SA branche de feature, jamais sur develop/main

# Vérifier avant de pousser
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

## 4. Commits

Format [Conventional Commits](https://www.conventionalcommits.org/fr/) : `type(scope): description (US-xxx)`

| Type       | Usage                                           |
| ---------- | ----------------------------------------------- |
| `feat`     | Nouvelle fonctionnalité                         |
| `fix`      | Correction de bug                               |
| `test`     | Ajout ou modification de tests                  |
| `refactor` | Restructuration sans changement de comportement |
| `docs`     | Documentation                                   |
| `chore`    | Outillage, dépendances, configuration           |
| `ci`       | GitHub Actions                                  |
| `style`    | Formatage uniquement                            |

Scope = le domaine : `auth`, `users`, `roles`, `clients`, `contacts`, `projects`, `web`, `api`, `db`…

## 5. Pull Requests

1. Titre : `[US-030] Création d'un client` – cible : `develop`.
2. Remplir le modèle : lien vers l'issue (`Closes #12`), résumé, critères d'acceptation, comment tester, captures d'écran.
3. Signaler dans la PR : nouvelle dépendance (et pourquoi), nouvelle migration, fichier d'une autre tâche modifié.
4. Au moins **1 approbation**, `pnpm lint`, `pnpm typecheck`, `pnpm test` et `pnpm build` verts, conversations résolues, branche à jour avec `develop`.
5. **Personne ne merge sa propre PR.** Merge en **squash**, puis suppression de la branche.

Ces règles ne sont pas imposées par GitHub (pas de protection de branche) : chacun les respecte, et la relecture vérifie qu'elles l'ont été.

### Relire une PR

- Les critères d'acceptation sont-ils tous couverts ?
- Les routes sont-elles protégées (`@Roles`) ? Les DTO validés ? Swagger documenté ?
- Les tests demandés par la fiche de tâche sont-ils présents ?
- Le code reste-t-il dans le périmètre de la user story ?

## 6. Base de données (Prisma)

- Un fichier `.prisma` par domaine dans `apps/api/prisma/schema/`. Ne modifier que celui de son domaine (sinon : accord du responsable).
- **Une migration par PR**, créée **après** un rebase sur `develop` : `pnpm --filter api prisma migrate dev --name <description>`.
- Ne jamais modifier une migration déjà mergée.
- En cas de conflit : rebaser, supprimer sa migration non mergée, la recréer.

## 7. Fin de sprint – livraison

```bash
git checkout develop && git pull
git checkout -b release/sprint-1
# corrections de dernière minute uniquement, puis PR release/sprint-1 → main
# après le merge :
git checkout main && git pull
git tag -a v0.1.0 -m "Sprint 1"
git push origin v0.1.0
# reporter main dans develop (PR main → develop) si des corrections ont été faites sur la release
```

## 8. Sécurité

- Ne jamais committer `.env`, des mots de passe, des jetons ou des données réelles de clients.
- Un secret poussé par erreur doit être **changé immédiatement** (le supprimer de l'historique ne suffit pas).

## 9. Intégration continue et Docker (à mettre en place par l'équipe)

Le dépôt ne contient encore ni pipeline CI ni configuration Docker : leur mise en place est une tâche de l'équipe
(`chore/ci-github-actions`, `chore/docker-compose`).

**Docker** – pistes : un `docker-compose.yml` avec `db` (`postgres:18-alpine`, qui crée aussi `projectflow_test`), `api` et `web`.
L'API lit `DATABASE_URL` depuis l'environnement (les variables déjà définies ne sont jamais écrasées par `.env`).

**CI** –
les commandes à enchaîner existent déjà et passent en local :

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e     # nécessite PostgreSQL et DATABASE_URL_TEST (base dont le nom contient « test »)
pnpm build
```

Pistes : déclencher sur les PR vers `develop` et `main`, utiliser un service `postgres:18-alpine` pour les tests e2e,
et vérifier que les migrations correspondent au schéma (`pnpm --filter api exec prisma migrate diff --from-config-datasource --to-schema prisma/schema --exit-code`).

## 10. Conventions techniques

**API (NestJS)**

- Préfixe global `/api`, REST, ressources au pluriel (`/clients`, `/projects/:id/status`).
- Toute entrée passe par un DTO validé avec class-validator (`whitelist`, `forbidNonWhitelisted`, `transform`).
- Toutes les routes sont protégées par défaut (JWT) ; les routes publiques utilisent `@Public()`.
  À partir du Sprint 1, chaque route protégée déclare `@Roles(...)` selon la matrice `apps/api/src/common/permissions.ts` (Rami, T-013).
- Erreurs au format standard NestJS `{ statusCode, message, error }` ; les messages affichés aux utilisateurs sont en français.
- Swagger (`/api/docs`) : documenter chaque DTO et chaque route.
- Modèles Prisma en anglais, PascalCase ; enums en UPPER_SNAKE_CASE.

**Frontend (Next.js)**

- Textes de l'interface en français ; code et identifiants en anglais.
- Tous les appels HTTP passent par `src/lib/api` (Louay, T-008) : jamais de `fetch` direct depuis une page.
- Formulaires : react-hook-form + zod, un message d'erreur sous chaque champ invalide.
- Composants shadcn/ui, ajoutés avec la CLI shadcn (`components/ui` ne se modifie pas à la main).
- Composants partagés : `StatusBadge` (Salmen, T-018), `RoleBadge` (Shamseddine, T-012), `UserMenu` (Mohamed Ali, T-009 + Yassine, T-010).

**Tests**

- Tests unitaires de l'API à côté du fichier (`*.spec.ts`), tests e2e dans `apps/api/test/` (supertest, base de test).
- Chaque user story est livrée avec les tests demandés par sa fiche de tâche.

**Dépendances** – toute nouvelle dépendance est justifiée dans la description de la PR.
