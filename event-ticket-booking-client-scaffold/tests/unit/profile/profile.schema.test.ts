import { describe, expect, it } from 'vitest';
import { updateProfileSchema } from '@/modules/profile/schemas/profile.schema';

describe('updateProfileSchema', () => {
  it('trims a valid name', () => expect(updateProfileSchema.parse({ name: '  Rezowan M  ' })).toEqual({ name: 'Rezowan M' }));
  it('rejects names shorter than two characters', () => expect(updateProfileSchema.safeParse({ name: 'A' }).success).toBe(false));
  it('rejects names longer than 120 characters', () => expect(updateProfileSchema.safeParse({ name: 'a'.repeat(121) }).success).toBe(false));
});
