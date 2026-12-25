import type { RoleOption } from "../users/types";

export type SkillDto = { id: string; name: string; category: string | null };

export type MemberSkillDto = {
  skillId: string;
  name: string;
  category: string | null;
  /** 1 à 4 */
  level: number;
};

export type MemberDto = {
  /** Identifiant de l'utilisateur (utilisé dans /members/:id/profile) */
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  role: RoleOption;
  profile: {
    pole: string | null;
    weeklyHours: number;
    bio: string | null;
    skills: MemberSkillDto[];
  };
};

export type UpdateMemberProfilePayload = {
  pole?: string;
  weeklyHours?: number;
  bio?: string;
  skills?: { skillId: string; level: number }[];
};

export type MembersFilters = { search: string; skillId: string };

export const SKILL_LEVELS = [
  { value: 1, label: "Débutant" },
  { value: 2, label: "Intermédiaire" },
  { value: 3, label: "Avancé" },
  { value: 4, label: "Expert" },
] as const;

export const MAX_WEEKLY_HOURS = 168;

export function skillLevelLabel(level: number): string {
  return SKILL_LEVELS.find((l) => l.value === level)?.label ?? String(level);
}
