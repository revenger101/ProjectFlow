<!--
Titre de la PR : [US-xxx] Titre de la user story   (ex. [US-030] Création d'un client)
Branche : feature/US-xxx-description-courte → develop
-->

## User story

Closes #<!-- numéro de l'issue -->

- **User story :** US-xxx – <!-- titre -->
- **Tâche :** T-xxx
- **Fiche de tâche :** <!-- lien vers la fiche (Drive › Gestion de Projet › 07 Espace équipe – Suivi des tâches) -->

## Résumé

<!-- Ce qui a été fait, en quelques lignes. Mentionner les choix techniques importants. -->

## Critères d'acceptation

<!-- Recopier les critères de la user story et cocher ceux qui sont couverts. -->

- [ ] …
- [ ] …

## Comment tester

<!-- Étapes précises pour que le relecteur puisse vérifier. -->

1. `pnpm install && pnpm --filter api prisma migrate dev`
2. `pnpm dev`
3. …

## Captures d'écran

<!-- Pour toute modification visible dans l'interface (avant / après si pertinent). -->

## Changements hors périmètre

<!-- Fichiers d'une autre tâche modifiés, nouvelle dépendance, nouvelle migration : expliquer pourquoi. Sinon : « Aucun ». -->

- **Nouvelle dépendance :** aucune
- **Migration Prisma :** aucune
- **Fichiers d'une autre tâche :** aucun

## Definition of Done

- [ ] Code relu et approuvé par au moins 1 membre (je ne merge pas ma propre PR)
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` et `pnpm build` passent en local
- [ ] Tous les critères d'acceptation de la user story sont respectés
- [ ] Routes protégées avec `@Roles` selon la matrice des permissions
- [ ] Tests écrits (unitaires `*.spec.ts` et/ou e2e) selon la fiche de tâche
- [ ] Swagger et README mis à jour si nécessaire
- [ ] Branche rebasée sur `develop` (une seule migration par PR, créée après le rebase)
- [ ] Prêt pour la démonstration à la Sprint Review
