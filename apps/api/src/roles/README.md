# Module `roles`

Registered in `AppModule` since Sprint 0 (empty). Fill it in Sprint 1, staying in the scope of your user story.

| Owner       | Task  | User story                   | Scope                                                                                           |
| ----------- | ----- | ---------------------------- | ----------------------------------------------------------------------------------------------- |
| Shamseddine | T-012 | US-021 Attribution des rôles | `role.prisma`, role assignment, role change logged in AuditLog, role codes in `packages/shared` |

## Conventions

- Routes under `/api/roles`, plural resources, inputs validated by DTOs (class-validator).
- Every protected route declares `@Roles(...)` according to `src/common/permissions.ts` (T-013).
- Swagger: document each DTO and route (`@ApiTags('roles')`).
- Unit tests next to the files (`*.spec.ts`), e2e tests in `apps/api/test/`.
