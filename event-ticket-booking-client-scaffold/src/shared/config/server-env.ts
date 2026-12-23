import 'server-only';
import { z } from 'zod';
import { getPublicEnv } from './env';

const serverEnvSchema = z.object({
  SERVER_API_BASE_URL: z.string().url().optional(),
});

/** Use only from Server Components or other server-only modules. */
export function getServerApiBaseUrl(): string {
  const parsed = serverEnvSchema.safeParse({
    SERVER_API_BASE_URL: process.env.SERVER_API_BASE_URL,
  });

  if (!parsed.success) {
    throw new Error('SERVER_API_BASE_URL must be a valid absolute URL.');
  }

  return (parsed.data.SERVER_API_BASE_URL ?? getPublicEnv().apiBaseUrl).replace(/\/+$/, '');
}
