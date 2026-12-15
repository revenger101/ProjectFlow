import { ROLE_CODES, ROLE_LABELS } from '@projectflow/shared';
import { seedRoles } from './roles.seed.js';

describe('seedRoles', () => {
  it('upserts each of the 7 roles by code, with its label', async () => {
    const upsert = vi.fn().mockResolvedValue({});
    await seedRoles({ role: { upsert } } as never);

    expect(upsert).toHaveBeenCalledTimes(ROLE_CODES.length);
    for (const code of ROLE_CODES) {
      expect(upsert).toHaveBeenCalledWith({
        where: { code },
        update: { label: ROLE_LABELS[code] },
        create: { code, label: ROLE_LABELS[code] },
      });
    }
  });
});
