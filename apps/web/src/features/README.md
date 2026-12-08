# `src/features` – code by business domain

One folder per domain. Each folder contains the components, hooks, zod schemas and API calls of its domain.
Pages in `src/app` stay thin: they import from here.

```
features/<domain>/
├── components/     e.g. ClientForm.tsx, ClientsTable.tsx
├── hooks/          e.g. useClients.ts
├── api.ts          calls through src/lib/api (never fetch directly)
└── schemas.ts      zod schemas of the forms (messages in French)
```

| Folder      | Owners (Sprint 1)                                               |
| ----------- | --------------------------------------------------------------- |
| `auth/`     | Louay (T-008), Mohamed Ali (T-009)                              |
| `users/`    | Meriem (T-011), Yassine (T-010 – profile)                       |
| `roles/`    | Shamseddine (T-012 – `RoleBadge`), Rami (T-013 – `<Can>`)       |
| `clients/`  | Fatma (T-014), Fares (T-015)                                    |
| `contacts/` | Bechir (T-016)                                                  |
| `projects/` | Mohamed (T-017), Salmen (T-018 – `StatusBadge`), Bechir (T-019) |

Shared components used by several domains (`StatusBadge`, `RoleBadge`, `UserMenu`) are exported from their domain folder
and imported by the others.
