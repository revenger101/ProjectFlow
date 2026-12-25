import type { PrismaClient } from '../generated/prisma/client.js';

/**
 * Liste de départ des compétences (§10.2) – À CONFIRMER avec le Product Owner.
 * Les catégories sont une proposition.
 */
export const DEFAULT_SKILLS = [
  { name: 'Frontend', category: 'Technique' },
  { name: 'Backend', category: 'Technique' },
  { name: 'Base de données', category: 'Technique' },
  { name: 'DevOps', category: 'Technique' },
  { name: 'UI/UX', category: 'Design' },
  { name: 'Tests', category: 'Qualité' },
  { name: 'Gestion de projet', category: 'Gestion' },
  { name: 'Rédaction', category: 'Communication' },
] as const;

/**
 * Crée les compétences de départ (idempotent : relancer le seed ne modifie
 * pas une compétence existante, même si son nom ou sa catégorie ont été changés).
 */
export async function seedSkills(prisma: Pick<PrismaClient, 'skill'>): Promise<void> {
  for (const skill of DEFAULT_SKILLS) {
    await prisma.skill.upsert({
      where: { name: skill.name },
      update: {},
      create: { name: skill.name, category: skill.category },
    });
  }
}
