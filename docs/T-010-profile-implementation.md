# T-010 — Profil (US-013)

Suivi de l’implémentation de la fiche de tâche Sprint 1. Ce document complète la fiche de tâche sans changer son périmètre.

## Périmètre

### API

- `PATCH /api/users/me` : modifier le prénom et le nom de l’utilisateur connecté.
- `PATCH /api/users/me/password` : vérifier l’ancien mot de passe, appliquer la politique commune, puis enregistrer le nouveau mot de passe avec le service de hachage partagé.
- `POST /api/users/me/avatar` : accepter une image JPG ou PNG de 2 Mo maximum et l’enregistrer dans le dossier `uploads` du serveur.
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

| Responsable         | Élément à intégrer                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| Louay — T-008       | `GET /api/auth/me`, `AuthProvider`, client API et fonctions de hachage/vérification du mot de passe. |
| Meriem — T-011      | Modèle `User` avec `firstName`, `lastName`, `avatarUrl` et politique commune du mot de passe.        |
| Mohamed — T-017     | Relations `Project` / `ProjectMember` nécessaires à la liste des projets.                            |
| Salmen — T-018      | Composant `StatusBadge` pour le statut des projets.                                                  |
| Mohamed Ali — T-009 | Menu utilisateur partagé et lien « Mon profil ».                                                     |
| Rami — T-013        | Matrice des permissions à appliquer avec `@Roles`.                                                   |

Les trois dépendances formelles de T-010 sont T-008, T-011 et T-017. Les autres éléments sont des intégrations partagées ou une exigence de la Definition of Done.

## Suivi de la Definition of Done

| Critère                                         | État       | Preuve / élément restant                                                                                                                                                                                                                               |
| ----------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Nom, photo et mot de passe modifiables          | En cours   | Interface de démonstration et DTO prêts; aucune route n’enregistre encore les modifications.                                                                                                                                                           |
| Projets de l’utilisateur consultables           | En cours   | L’interface utilise des données d’exemple; relation T-017 et endpoint restent à intégrer.                                                                                                                                                              |
| Tâches signalées comme disponibles au Sprint 3  | Préparé    | État vide présent dans `/profile`.                                                                                                                                                                                                                     |
| Ancien mot de passe incorrect refusé            | À vérifier | Test et endpoint bloqués par l’intégration T-008/T-011.                                                                                                                                                                                                |
| Photo de plus de 2 Mo refusée                   | Partiel    | Utilitaire serveur de validation MIME/taille ajouté et couvert par un test unitaire; le rejet HTTP attend l’endpoint d’upload.                                                                                                                         |
| E2E : `PATCH /api/users/me` met à jour le nom   | À vérifier | Endpoint, modèle `User` et guard d’authentification requis.                                                                                                                                                                                            |
| Routes protégées avec `@Roles` selon la matrice | À vérifier | Intégrer T-013 et confirmer les rôles avec Rami.                                                                                                                                                                                                       |
| Format, lint, typecheck, tests et build verts   | Partiel    | `pnpm format:check`, `pnpm lint`, typecheck API/web, tests unitaires API (18) et build API passent. `pnpm build` échoue quand Next.js tente de télécharger Geist depuis Google Fonts; E2E non lancé car PostgreSQL ne répond pas sur `127.0.0.1:5432`. |
| PR relue et fusionnée dans `develop`            | À faire    | Une autre personne doit approuver et effectuer le merge.                                                                                                                                                                                               |
| Démonstration acceptée par le Product Owner     | À faire    | À confirmer en Sprint Review.                                                                                                                                                                                                                          |

## Blocages d’intégration connus

- `User` et ses champs de profil ne sont pas encore définis dans `user.prisma` (T-011).
- Le service de hachage/vérification et l’authentification ne sont pas encore présents (T-008); la protection par rôles dépend aussi de T-013.
- Le modèle de projet et la relation de membre ne sont pas encore définis (T-017).
- Ces absences empêchent les handlers API, l’intégration des formulaires et les tests demandés contre les routes finales. Le travail provisoire ci-dessus ne remplace pas ces critères.

## État de l’aperçu frontend

Le composant prévoit le formulaire du nom et l’aperçu de la photo côté navigateur. Leur exécution reste à confirmer. Le tableau « Mes projets » utilise une ligne d’exemple. Aucun de ces aperçus ne représente encore des données persistées. Les intégrations API, `StatusBadge` et `UserMenu` doivent remplacer les éléments provisoires avant que les critères correspondants soient considérés comme terminés.
