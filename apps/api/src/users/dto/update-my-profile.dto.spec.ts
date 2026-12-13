import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { UpdateMyProfileDto } from './update-my-profile.dto.js';

describe('UpdateMyProfileDto', () => {
  it('accepts and trims a first and last name', () => {
    const dto = plainToInstance(UpdateMyProfileDto, {
      firstName: '  Yassine ',
      lastName: ' Ben Salem  ',
    });

    expect(validateSync(dto)).toHaveLength(0);
    expect(dto.firstName).toBe('Yassine');
    expect(dto.lastName).toBe('Ben Salem');
  });

  it('rejects missing names', () => {
    const dto = plainToInstance(UpdateMyProfileDto, {});

    const errors = validateSync(dto);
    const invalidProperties = errors.map((error) => error.property);

    expect(invalidProperties).toContain('firstName');
    expect(invalidProperties).toContain('lastName');
  });

  it('rejects blank or non-string names', () => {
    const dto = plainToInstance(UpdateMyProfileDto, {
      firstName: '   ',
      lastName: 42,
    });

    const errors = validateSync(dto);
    const invalidProperties = errors.map((error) => error.property);

    expect(invalidProperties).toContain('firstName');
    expect(invalidProperties).toContain('lastName');
  });
});
