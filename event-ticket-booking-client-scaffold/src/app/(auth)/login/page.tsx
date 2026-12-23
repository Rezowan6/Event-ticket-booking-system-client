import type { Metadata } from 'next';
import Link from 'next/link';

import { LoginForm } from '@/modules/auth/components/LoginForm';
import { APP_ROUTES } from '@/shared/constants/routes';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your Event Ticket Booking account.',
};

export default function LoginPage() {
  return (
    <section className="border-border bg-surface w-full max-w-md rounded-2xl border p-6 shadow-(--shadow-soft) sm:p-8">
      <div className="mb-8">
        <p className="text-brand text-sm font-semibold">Welcome back</p>

        <h1 className="text-foreground mt-2 text-2xl font-bold tracking-tight">
          Sign in to your account
        </h1>

        <p className="text-muted mt-2 text-sm leading-6">
          Enter your email and password to continue.
        </p>
      </div>

      <LoginForm />

      <p className="text-muted mt-6 text-center text-xs">
        By continuing, you agree to use the platform responsibly.
      </p>

      <Link
        href={APP_ROUTES.home}
        className="text-muted hover:text-foreground mt-5 block text-center text-sm"
      >
        Back to home
      </Link>
    </section>
  );
}
