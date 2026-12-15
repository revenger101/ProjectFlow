import type { ProjectStatus, RoleCode } from "@projectflow/shared";
import { ApiError, apiFetch, clearToken, getToken } from "@/lib/api";
import { API_URL } from "@/lib/env";
import type { ProfileDetailsValues } from "./profile-schemas";

export type MyProject = {
  id: string;
  name: string;
  status: ProjectStatus;
  client: {
    id: string;
    name: string;
  };
  isTeamLead: boolean;
};

export type MyProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  isActive: boolean;
  role: {
    id: string;
    code: RoleCode;
    label: string;
  };
};

export function fetchMyProfile() {
  return apiFetch<MyProfile>("/users/me");
}

export function fetchMyProjects() {
  return apiFetch<MyProject[]>("/users/me/projects");
}

export function updateMyProfile(values: ProfileDetailsValues) {
  return apiFetch<MyProfile>("/users/me", { method: "PATCH", body: values });
}

export function changeMyPassword(input: { currentPassword: string; newPassword: string }) {
  return apiFetch<{ message: string }>("/users/me/password", { method: "PATCH", body: input });
}

/**
 * Multipart upload uses fetch directly with Louay's token helpers because `apiFetch`
 * in `@/lib/api` always forces `Content-Type: application/json`.
 */
export async function uploadMyAvatar(file: File): Promise<MyProfile> {
  const formData = new FormData();
  formData.append("file", file);

  const token = getToken();
  const res = await fetch(`${API_URL}/users/me/avatar`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: formData,
  });

  if (!res.ok) {
    let message = "Erreur lors de l’envoi de la photo.";
    try {
      const data = (await res.json()) as { message?: string | string[] };
      message = Array.isArray(data.message) ? data.message.join(", ") : (data.message ?? message);
    } catch {
      // response without a JSON body
    }

    if (res.status === 401) {
      clearToken();
    }
    throw new ApiError(res.status, message);
  }

  return (await res.json()) as MyProfile;
}

export function resolveAvatarUrl(avatarUrl: string | null): string | null {
  if (!avatarUrl) return null;
  if (/^https?:\/\//i.test(avatarUrl)) return avatarUrl;
  const apiOrigin = API_URL.replace(/\/api\/?$/, "");
  return `${apiOrigin}${avatarUrl.startsWith("/") ? avatarUrl : `/${avatarUrl}`}`;
}
