# T-010 — Profil (US-013)

Suivi de l’implémentation de la fiche de tâche Sprint 1. Ce document complète la fiche de tâche sans changer son périmètre.

## Périmètre

### API

- `GET /api/users/me` : consulter les informations du profil de l’utilisateur connecté.
- `PATCH /api/users/me` : modifier le prénom et le nom de l’utilisateur connecté.
- `PATCH /api/users/me/password` : vérifier l’ancien mot de passe, appliquer la politique commune, puis enregistrer le nouveau mot de passe haché.
- `POST /api/users/me/avatar` : accepter une image JPG ou PNG de 2 Mo maximum et l’enregistrer dans `uploads/avatars` du serveur.
- `GET /api/users/me/projects` : lister les projets où l’utilisateur connecté est Team Lead ou membre.

### Interface

- `/profile` : informations personnelles, formulaire du nom, photo avec aperçu et formulaire de changement de mot de passe.
- « Mes projets » : nom du projet, client et statut.
- « Mes tâches » : état vide indiquant que le module Tâches arrivera au Sprint 3.
- « Mon profil » dans le menu utilisateur partagé de l’en-tête.

### Tests demandés

- Unitaire : refuser le changement de mot de passe si l’ancien mot de passe est incorrect.
- Unitaire : refuser une photo de plus de 2 Mo.
- E2E : `PATCH /api/users/me` met à jour le nom.

## Dépendances et coordination

| Responsable         | Élément à intégrer                                                                               | État local (après merge `US-020`)                    |
| ------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Meriem — T-011      | Modèle `User` avec `firstName`, `lastName`, `avatarUrl` et politique commune du mot de passe.    | Intégré localement via merge `US-020`.               |
| Louay — T-008       | `GET /api/auth/me`, `JwtAuthGuard`, `AuthProvider`, `src/lib/api` et service de hachage partagé. | En attente (`req.user` et `src/lib/api` manquants).  |
| Mohamed — T-017     | Relations `Project` / `ProjectMember` nécessaires à la liste des projets.                        | En attente (`project.prisma` vide).                  |
| Salmen — T-018      | Composant `StatusBadge` pour le statut des projets.                                              | En attente (`PROJECT_STATUSES` seul dans `develop`). |
| Mohamed Ali — T-009 | Menu utilisateur partagé et lien « Mon profil ».                                                 | En attente.                                          |
| Rami — T-013        | Matrice des permissions à appliquer avec `@Roles`.                                               | En attente.                                          |

## Suivi de la Definition of Done

| Critère                                         | État                     | Preuve / élément restant                                                                                                                                                                                  |
| ----------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nom, photo et mot de passe modifiables          | Backend prêt / UI locale | `ProfileController` + `ProfileService` implémentés (`GET/PATCH /users/me`, `PATCH /users/me/password`, `POST /users/me/avatar`); branchement front en attente de `T-008` (`src/lib/api`, `AuthProvider`). |
| Projets de l’utilisateur consultables           | En attente               | `GET /api/users/me/projects` et tableau « Mes projets » bloqués par `T-017` (`Project` / `ProjectMember`) et `T-018` (`StatusBadge`).                                                                     |
| Tâches signalées comme disponibles au Sprint 3  | Préparé                  | État vide présent dans `/profile`.                                                                                                                                                                        |
| Ancien mot de passe incorrect refusé            | Fait (unitaire)          | Couvert dans `apps/api/src/users/profile.service.spec.ts` contre `bcrypt` et `ProfileService.changePassword`.                                                                                             |
| Photo de plus de 2 Mo refusée                   | Fait (unitaire)          | Couvert dans `profile-avatar-validation.spec.ts` et `profile.service.spec.ts` (`ProfileService.uploadAvatar`).                                                                                            |
| E2E : `PATCH /api/users/me` met à jour le nom   | À faire                  | Nécessite `JwtAuthGuard` (`T-008`) pour authentifier `req.user` en E2E et PostgreSQL actif.                                                                                                               |
| Routes protégées avec `@Roles` selon la matrice | À faire                  | Intégrer `JwtAuthGuard` (`T-008`) et `@Roles` (`T-013`).                                                                                                                                                  |
| Format, lint, typecheck, tests et build verts   | Partiel                  | API lint, typecheck, unit tests et build à vérifier après ajout de `ProfileService`; `apps/web` dépend de `@/lib/api` (`T-008`) introduit par `US-020`.                                                   |
| PR relue et fusionnée dans `develop`            | À faire                  | Attendre d’abord le merge de `US-020`, `T-008` et `T-017` dans `develop`, puis rebaser `feature/US-013-profil`.                                                                                           |
| Démonstration acceptée par le Product Owner     | À faire                  | À confirmer en Sprint Review.                                                                                                                                                                             |
