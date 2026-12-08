# Module `contacts`

Registered in `AppModule` since Sprint 0 (empty). Fill it in Sprint 1, staying in the scope of your user story.

| Owner  | Task  | User story                | Scope                                                                  |
| ------ | ----- | ------------------------- | ---------------------------------------------------------------------- |
| Bechir | T-016 | US-033 Contacts du client | ClientContact model in `client.prisma`, CRUD contacts, primary contact |

## Conventions

- Routes under `/api/contacts`, plural resources, inputs validated by DTOs (class-validator).
- Every protected route declares `@Roles(...)` according to `src/common/permissions.ts` (T-013).
- Swagger: document each DTO and route (`@ApiTags('contacts')`).
- Unit tests next to the files (`*.spec.ts`), e2e tests in `apps/api/test/`.
