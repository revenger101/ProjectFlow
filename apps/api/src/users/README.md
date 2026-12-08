# Module `users`

Registered in `AppModule` since Sprint 0 (empty). Fill it in Sprint 1, staying in the scope of your user story.

| Owner   | Task  | User story                      | Scope                                                     |
| ------- | ----- | ------------------------------- | --------------------------------------------------------- |
| Meriem  | T-011 | US-020 Gestion des utilisateurs | `user.prisma`, CRUD users, deactivation, Super Admin seed |
| Yassine | T-010 | US-013 Profil                   | `GET/PATCH /users/me*` routes (name, photo, password)     |

## Conventions

- Routes under `/api/users`, plural resources, inputs validated by DTOs (class-validator).
- Every protected route declares `@Roles(...)` according to `src/common/permissions.ts` (T-013).
- Swagger: document each DTO and route (`@ApiTags('users')`).
- Unit tests next to the files (`*.spec.ts`), e2e tests in `apps/api/test/`.
