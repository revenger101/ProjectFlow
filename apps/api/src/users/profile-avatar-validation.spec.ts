import {
  MAX_PROFILE_AVATAR_SIZE_BYTES,
  validateProfileAvatar,
} from './profile-avatar-validation.js';

describe('validateProfileAvatar', () => {
  it('accepts a JPG or PNG at the 2 MB limit', () => {
    expect(
      validateProfileAvatar({ mimetype: 'image/jpeg', size: MAX_PROFILE_AVATAR_SIZE_BYTES }),
    ).toBe('valid');
    expect(validateProfileAvatar({ mimetype: 'image/png', size: 1024 })).toBe('valid');
  });

  it('rejects an image larger than 2 MB', () => {
    expect(
      validateProfileAvatar({ mimetype: 'image/png', size: MAX_PROFILE_AVATAR_SIZE_BYTES + 1 }),
    ).toBe('too-large');
  });

  it('rejects unsupported image types', () => {
    expect(validateProfileAvatar({ mimetype: 'image/gif', size: 1024 })).toBe('unsupported-type');
  });

  it('reports a missing file', () => {
    expect(validateProfileAvatar(undefined)).toBe('missing');
  });
});
