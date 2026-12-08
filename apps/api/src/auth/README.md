# Module `auth`

Registered in `AppModule` since Sprint 0 (empty). Fill it in Sprint 1, staying in the scope of your user story.

| Owner       | Task  | User story         | Scope                                                                                |
| ----------- | ----- | ------------------ | ------------------------------------------------------------------------------------ |
| Louay       | T-008 | US-010 Connexion   | POST /auth/login, password hashing, JWT strategy, JwtAuthGuard (global), `@Public()` |
| Mohamed Ali | T-009 | US-011 Déconnexion | POST /auth/logout, tokenVersion check                                                |

## Conventions

- Routes under `/api/auth`, plural resources, inputs validated by DTOs (class-validator).
- Every protected route declares `@Roles(...)` according to `src/common/permissions.ts` (T-013).
- Swagger: document each DTO and route (`@ApiTags('auth')`).
- Unit tests next to the files (`*.spec.ts`), e2e tests in `apps/api/test/`.
