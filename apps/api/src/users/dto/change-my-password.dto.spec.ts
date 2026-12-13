import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { ChangeMyPasswordDto } from './change-my-password.dto.js';

describe('ChangeMyPasswordDto', () => {
  it('accepts a current password and a policy-compliant new password', () => {
    const dto = plainToInstance(ChangeMyPasswordDto, {
      currentPassword: 'Current123',
      newPassword: 'NewPass123',
    });

    expect(validateSync(dto)).toHaveLength(0);
  });

  it('rejects a missing current password', () => {
    const dto = plainToInstance(ChangeMyPasswordDto, { newPassword: 'NewPass123' });

    expect(validateSync(dto).map((error) => error.property)).toContain('currentPassword');
  });

  it.each(['short1A', 'lowercase123', 'UppercaseOnly'])(
    'rejects a new password that violates policy',
    (newPassword) => {
      const dto = plainToInstance(ChangeMyPasswordDto, {
        currentPassword: 'Current123',
        newPassword,
      });

      expect(validateSync(dto).map((error) => error.property)).toContain('newPassword');
    },
  );
});
