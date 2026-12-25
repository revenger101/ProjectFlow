import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateMemberProfileDto } from './update-member-profile.dto.js';

const SKILL_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_SKILL_ID = '22222222-2222-4222-8222-222222222222';

async function errorsFor(payload: Record<string, unknown>) {
  return validate(plainToInstance(UpdateMemberProfileDto, payload));
}

describe('UpdateMemberProfileDto', () => {
  describe('niveau de compétence (1 à 4)', () => {
    it.each([0, 5, -1, 10])('refuse le niveau %i', async (level) => {
      const errors = await errorsFor({ skills: [{ skillId: SKILL_ID, level }] });
      expect(errors).not.toHaveLength(0);
    });

    it('refuse un niveau décimal', async () => {
      const errors = await errorsFor({ skills: [{ skillId: SKILL_ID, level: 2.5 }] });
      expect(errors).not.toHaveLength(0);
    });

    it.each([1, 2, 3, 4])('accepte le niveau %i', async (level) => {
      const errors = await errorsFor({ skills: [{ skillId: SKILL_ID, level }] });
      expect(errors).toHaveLength(0);
    });

    it('refuse la même compétence deux fois', async () => {
      const errors = await errorsFor({
        skills: [
          { skillId: SKILL_ID, level: 2 },
          { skillId: SKILL_ID, level: 3 },
        ],
      });
      expect(errors).not.toHaveLength(0);
    });

    it('accepte plusieurs compétences différentes', async () => {
      const errors = await errorsFor({
        skills: [
          { skillId: SKILL_ID, level: 2 },
          { skillId: OTHER_SKILL_ID, level: 4 },
        ],
      });
      expect(errors).toHaveLength(0);
    });
  });

  describe('heures disponibles par semaine', () => {
    it.each([-1, -10])('refuse les heures négatives (%i)', async (weeklyHours) => {
      const errors = await errorsFor({ weeklyHours });
      expect(errors).not.toHaveLength(0);
    });

    it('refuse plus de 168 heures par semaine', async () => {
      const errors = await errorsFor({ weeklyHours: 169 });
      expect(errors).not.toHaveLength(0);
    });

    it('refuse une valeur qui n’est pas un nombre', async () => {
      const errors = await errorsFor({ weeklyHours: 'beaucoup' });
      expect(errors).not.toHaveLength(0);
    });

    it.each([0, 20, 35, 168])('accepte %i heures', async (weeklyHours) => {
      const errors = await errorsFor({ weeklyHours });
      expect(errors).toHaveLength(0);
    });
  });

  it('accepte une mise à jour vide (tout est facultatif)', async () => {
    const errors = await errorsFor({});
    expect(errors).toHaveLength(0);
  });
});
