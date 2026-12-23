import { z } from 'zod';

const publicEnvSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().trim().default(''),
  NEXT_PUBLIC_SUPPORT_EMAIL: z.union([z.string().email(), z.literal('')]).default(''),
});

export interface PublicEnv {
  apiBaseUrl: string;
  appUrl: string;
  googleClientId: string;
  supportEmail: string;
}

/**
 * Resolve public variables lazily so Next.js can build static routes without
 * importing environment configuration into every server-rendered module.
 * Call this from API/configuration code before making network requests.
 */
export function getPublicEnv(): PublicEnv {
  const parsed = publicEnvSchema.safeParse({
    // Keep direct process.env references so Next.js can inline NEXT_PUBLIC_* values.
    NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    NEXT_PUBLIC_SUPPORT_EMAIL: process.env.NEXT_PUBLIC_SUPPORT_EMAIL,
  });

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'environment'}: ${issue.message}`)
      .join('; ');

    throw new Error(`Invalid client environment configuration: ${details}`);
  }

  return {
    apiBaseUrl: parsed.data.NEXT_PUBLIC_API_BASE_URL.replace(/\/+$/, ''),
    appUrl: parsed.data.NEXT_PUBLIC_APP_URL.replace(/\/+$/, ''),
    googleClientId: parsed.data.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    supportEmail: parsed.data.NEXT_PUBLIC_SUPPORT_EMAIL,
  };
}
