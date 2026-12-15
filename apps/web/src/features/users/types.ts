export type RoleOption = { id: string; code: string; label: string };

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  isActive: boolean;
  role: RoleOption;
  createdAt: string;
};

export type UsersPage = {
  data: User[];
  meta: { total: number; page: number; limit: number; totalPages: number };
};

export type UsersFilters = {
  search: string;
  role: string; // code du rôle, "" = tous
  status: "" | "active" | "inactive";
  page: number;
};
