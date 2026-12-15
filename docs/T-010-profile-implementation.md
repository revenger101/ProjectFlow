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

| Responsable         | Élément à intégrer                                                                                     | État local (après merge `US-020`, `US-101`, `US-010` & `US-100`)               |
| ------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Meriem — T-011      | Modèle `User` avec `firstName`, `lastName`, `avatarUrl` et politique commune du mot de passe.          | Intégré localement via merge `US-020`.                                         |
| Louay — T-008       | `GET /api/auth/me`, `JwtAuthGuard`, `password.util.ts` (back) + `AuthProvider`, `src/lib/api` (front). | Intégré via merge `US-010` (back + front `/login` & `src/lib/api`).            |
| Mohamed — T-017     | Relations `Project` / `ProjectMember` nécessaires à la liste des projets.                              | Intégré localement via merge `US-100` (`GET /api/users/me/projects` branché).  |
| Salmen — T-018      | Composant `StatusBadge` pour le statut des projets.                                                    | Intégré localement via merge `US-101` (`StatusBadge` utilisé dans `/profile`). |
| Mohamed Ali — T-009 | Menu utilisateur partagé et lien « Mon profil ».                                                       | En attente.                                                                    |
| Rami — T-013        | Matrice des permissions à appliquer avec `@Roles`.                                                     | En attente.                                                                    |

## Suivi de la Definition of Done

| Critère                                         | État                      | Preuve / élément restant                                                                                                                                         |
| ----------------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nom, photo et mot de passe modifiables          | Fait (local)              | `ProfileController` + `ProfileService` reliés à `JwtAuthGuard` et `password.util.ts`; `/profile` relié à `src/lib/api` (`T-008`) et `/uploads/` servi par l’API. |
| Projets de l’utilisateur consultables           | Fait (local)              | `GET /api/users/me/projects` implémenté et relié à « Mes projets » dans `/profile` avec `StatusBadge` (`T-018`).                                                 |
| Tâches signalées comme disponibles au Sprint 3  | Préparé                   | État vide présent dans `/profile`.                                                                                                                               |
| Ancien mot de passe incorrect refusé            | Fait (unitaire)           | Couvert dans `apps/api/src/users/profile.service.spec.ts` contre `comparePassword` et `ProfileService.changePassword`.                                           |
| Photo de plus de 2 Mo refusée                   | Fait (unitaire)           | Couvert dans `profile-avatar-validation.spec.ts` et `profile.service.spec.ts` (`ProfileService.uploadAvatar`).                                                   |
| E2E : `PATCH /api/users/me` met à jour le nom   | Écrit (à exécuter sur DB) | Écrit dans `apps/api/test/profile.e2e-spec.ts` (connexion `POST /api/auth/login` + `PATCH /api/users/me`); nécessite PostgreSQL test actif.                      |
| Routes protégées avec `@Roles` selon la matrice | Partiel                   | Protégées par `JwtAuthGuard` global (`T-008`); `@Roles` reste en attente de `T-013`.                                                                             |
| Format, lint, typecheck, tests et build verts   | En cours de vérification  | Vérifier `apps/api` (`lint`, `typecheck`, `test`, `build`, `test:e2e`) et `apps/web` (`typecheck`, `lint`).                                                      |
| PR relue et fusionnée dans `develop`            | À faire                   | Attendre le merge de `T-013`, `T-017` et `T-009` dans `develop`, puis rebaser `feature/US-013-profil`.                                                           |
| Démonstration acceptée par le Product Owner     | À faire                   | À confirmer en Sprint Review.                                                                                                                                    |
