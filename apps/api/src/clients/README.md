# Module `clients`

Registered in `AppModule` since Sprint 0 (empty). Fill it in Sprint 1, staying in the scope of your user story.

| Owner | Task  | User story                       | Scope                                                                |
| ----- | ----- | -------------------------------- | -------------------------------------------------------------------- |
| Fatma | T-014 | US-030 Création d'un client      | `client.prisma` (Client, fields of §4.2), `POST /clients`            |
| Fares | T-015 | US-031 Modification et archivage | `PATCH /clients/:id`, archiving, `GET /clients` filterable by status |

## Routes

| Method | Route          | Task  | Description                                                   |
| ------ | -------------- | ----- | ------------------------------------------------------------- |
| `POST` | `/api/clients` | T-014 | Create a client (fields of §4.2), 201 with the created client |

## Conventions

- Routes under `/api/clients`, plural resources, inputs validated by DTOs (class-validator).
- Every protected route declares `@Roles(...)` according to `src/common/permissions.ts` (T-013).
- Swagger: document each DTO and route (`@ApiTags('clients')`).
- Unit tests next to the files (`*.spec.ts`), e2e tests in `apps/api/test/`.
