import type { ClientDto, ProjectDto, ProjectStatus } from "@projectflow/shared";
import { apiFetch } from "@/lib/api";
import type { UsersPage } from "../users/types";
import type { CreateProjectPayload } from "./types";

export function fetchActiveClients(): Promise<ClientDto[]> {
  return apiFetch<ClientDto[]>("/clients?status=ACTIF");
}

export function fetchTeamLeads(): Promise<UsersPage> {
  return apiFetch<UsersPage>("/users?role=TEAM_LEAD&status=active&limit=100");
}

export function fetchActiveMembers(): Promise<UsersPage> {
  return apiFetch<UsersPage>("/users?status=active&limit=100");
}

export function createProject(payload: CreateProjectPayload): Promise<ProjectDto> {
  return apiFetch<ProjectDto>("/projects", {
    method: "POST",
    body: payload,
  });
}

export function fetchProject(id: string): Promise<ProjectDto> {
  return apiFetch<ProjectDto>(`/projects/${id}`);
}

export type ProjectStatusHistoryEntry = {
  id: string;
  projectId: string;
  previousStatus: ProjectStatus;
  newStatus: ProjectStatus;
  comment?: string;
  userId: string;
  createdAt: string;
};

export function updateProjectStatus(
  id: string,
  payload: { status: ProjectStatus; comment?: string },
): Promise<{ id: string; status: ProjectStatus }> {
  return apiFetch<{ id: string; status: ProjectStatus }>(`/projects/${id}/status`, {
    method: "PATCH",
    body: payload,
  });
}

export function fetchProjectStatusHistory(
  id: string,
): Promise<ProjectStatusHistoryEntry[]> {
  return apiFetch<ProjectStatusHistoryEntry[]>(`/projects/${id}/status-history`);
}
