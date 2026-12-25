// Tous les appels passent par le client API (src/lib/api).
import { apiFetch } from "@/lib/api";
import type { MemberDto, MembersFilters, SkillDto, UpdateMemberProfilePayload } from "./types";

export function fetchMembers(filters: MembersFilters): Promise<MemberDto[]> {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.skillId) params.set("skillId", filters.skillId);
  const query = params.toString();
  return apiFetch<MemberDto[]>(`/members${query ? `?${query}` : ""}`);
}

export function fetchSkills(): Promise<SkillDto[]> {
  return apiFetch<SkillDto[]>("/skills");
}

export function updateMemberProfile(
  memberId: string,
  payload: UpdateMemberProfilePayload,
): Promise<MemberDto> {
  return apiFetch<MemberDto>(`/members/${memberId}/profile`, { method: "PATCH", body: payload });
}
