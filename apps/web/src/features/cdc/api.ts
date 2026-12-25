import { ApiError, apiFetch } from "@/lib/api";
import type {
  Cdc,
  CdcVersionDetail,
  CdcVersionSummary,
  SaveSectionResult,
} from "./types";

/** The CDC of a project, or null when the project has none yet. */
export async function fetchProjectCdc(projectId: string): Promise<Cdc | null> {
  try {
    return await apiFetch<Cdc>(`/projects/${projectId}/cdc`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export function createCdc(projectId: string, input: { title: string }) {
  return apiFetch<unknown>(`/projects/${projectId}/cdc`, { method: "POST", body: input });
}

export function saveSection(cdcId: string, key: string, content: string) {
  return apiFetch<SaveSectionResult>(`/cdc/${cdcId}/sections/${key}`, {
    method: "PATCH",
    body: { content },
  });
}

export function createCdcVersion(cdcId: string, input: { comment?: string }) {
  return apiFetch<CdcVersionDetail>(`/cdc/${cdcId}/versions`, {
    method: "POST",
    body: input,
  });
}

export function fetchCdcVersions(cdcId: string) {
  return apiFetch<CdcVersionSummary[]>(`/cdc/${cdcId}/versions`);
}

export function fetchCdcVersion(versionId: string) {
  return apiFetch<CdcVersionDetail>(`/cdc/versions/${versionId}`);
}
