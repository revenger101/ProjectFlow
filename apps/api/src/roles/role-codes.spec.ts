import { ROLE_CODES, ROLE_LABELS, isRoleCode } from '@projectflow/shared';
import { RoleCode } from '../generated/prisma/enums.js';

describe('Role codes', () => {
  it('packages/shared and the Prisma RoleCode enum list the same codes in the same order', () => {
    expect([...ROLE_CODES]).toEqual(Object.values(RoleCode));
  });

  it('has the 7 roles of US-021', () => {
    expect(ROLE_CODES).toHaveLength(7);
  });

  it('has a non-empty label for every role', () => {
    for (const code of ROLE_CODES) {
      expect(ROLE_LABELS[code].trim()).not.toBe('');
    }
  });

  it('isRoleCode accepts only the known codes', () => {
    expect(isRoleCode('SUPER_ADMIN')).toBe(true);
    expect(isRoleCode('super_admin')).toBe(false);
    expect(isRoleCode('ADMIN')).toBe(false);
    expect(isRoleCode(undefined)).toBe(false);
  });
});
