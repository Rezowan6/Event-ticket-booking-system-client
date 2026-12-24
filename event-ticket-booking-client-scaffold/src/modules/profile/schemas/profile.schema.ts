import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120, 'Name must be at most 120 characters'),
});
export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;
