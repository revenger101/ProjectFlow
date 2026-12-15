// Tous les appels passent par le client API (src/lib/api, Louay T-008).
// Adapter la signature de apiFetch si elle diffère : apiFetch<T>(path, { method, body }).
import { apiFetch } from "@/lib/api";
import type { RoleOption, User, UsersFilters, UsersPage } from "./types";

const PAGE_SIZE = 10;

export function fetchUsers(f: UsersFilters) {
  const params = new URLSearchParams({ page: String(f.page), limit: String(PAGE_SIZE) });
  if (f.search) params.set("search", f.search);
  if (f.role) params.set("role", f.role);
  if (f.status) params.set("status", f.status);
  return apiFetch<UsersPage>(`/users?${params.toString()}`);
}

// GET /roles est fourni par Shamseddine (T-012) : [{ id, code, label }]
export function fetchRoles() {
  return apiFetch<RoleOption[]>("/roles");
}

export type CreateUserInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleId: string;
};

export function createUser(input: CreateUserInput) {
  return apiFetch<User>("/users", { method: "POST", body: input });
}

export function updateUser(id: string, input: Partial<Omit<CreateUserInput, "password">>) {
  return apiFetch<User>(`/users/${id}`, { method: "PATCH", body: input });
}

export function setUserActive(id: string, active: boolean) {
  return apiFetch<User>(`/users/${id}/${active ? "activate" : "deactivate"}`, {
    method: "PATCH",
  });
}
