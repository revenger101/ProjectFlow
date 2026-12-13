export const MAX_PROFILE_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;

export const PROFILE_AVATAR_MIME_TYPES = ['image/jpeg', 'image/png'] as const;

export type ProfileAvatarMetadata = {
  mimetype: string;
  size: number;
};

export type ProfileAvatarValidationResult = 'valid' | 'missing' | 'unsupported-type' | 'too-large';

/** Pure metadata check for the T-010 avatar upload contract. */
export function validateProfileAvatar(
  file: ProfileAvatarMetadata | null | undefined,
): ProfileAvatarValidationResult {
  if (!file) return 'missing';
  if (!(PROFILE_AVATAR_MIME_TYPES as readonly string[]).includes(file.mimetype)) {
    return 'unsupported-type';
  }
  if (file.size > MAX_PROFILE_AVATAR_SIZE_BYTES) return 'too-large';
  return 'valid';
}
