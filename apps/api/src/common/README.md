# `src/common` – shared building blocks

Code used by several modules. Keep it generic: no business logic of a specific domain here.

| Folder / file    | Content                                                                                                | Owner (Sprint 1) |
| ---------------- | ------------------------------------------------------------------------------------------------------ | ---------------- |
| `decorators/`    | `@Public()` (routes without JWT)                                                                       | Louay – T-008    |
| `decorators/`    | `@Roles(...)`                                                                                          | Rami – T-013     |
| `guards/`        | `JwtAuthGuard` (registered globally: every route is protected by default)                              | Louay – T-008    |
| `guards/`        | `RolesGuard`                                                                                           | Rami – T-013     |
| `permissions.ts` | Permission matrix (role → allowed actions)                                                             | Rami – T-013     |
| `filters/`       | Exception filters (errors keep the NestJS format `{ statusCode, message, error }`, messages in French) | on request       |
| `pipes/`         | Custom pipes (e.g. `ParseUUIDPipe` variants)                                                           | on request       |

Any addition here must be reviewed by the Team Lead, because every module depends on it.
