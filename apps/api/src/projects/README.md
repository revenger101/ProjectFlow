# Module `projects`

Registered in `AppModule` since Sprint 0 (empty). Fill it in Sprint 1, staying in the scope of your user story.

| Owner   | Task  | User story                  | Scope                                                                          |
| ------- | ----- | --------------------------- | ------------------------------------------------------------------------------ |
| Mohamed | T-017 | US-100 Création d'un projet | `project.prisma` (Project, ProjectMember, fields of §11.2), `POST /projects`   |
| Salmen  | T-018 | US-101 Statut du projet     | ProjectStatus enum (§11.3), `PATCH /projects/:id/status`, status history       |
| Bechir  | T-019 | US-102 Liste des projets    | `GET /projects` with filters (status, client, priority) and visibility by role |

## Conventions

- Routes under `/api/projects`, plural resources, inputs validated by DTOs (class-validator).
- Every protected route declares `@Roles(...)` according to `src/common/permissions.ts` (T-013).
- Swagger: document each DTO and route (`@ApiTags('projects')`).
- Unit tests next to the files (`*.spec.ts`), e2e tests in `apps/api/test/`.
