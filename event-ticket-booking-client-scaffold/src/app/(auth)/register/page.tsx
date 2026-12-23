import type { Metadata } from 'next';
import Link from 'next/link';

import { RegisterForm } from '@/modules/auth/components/RegisterForm';
import { APP_ROUTES } from '@/shared/constants/routes';

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create your Event Ticket Booking account.',
};

export default function RegisterPage() {
  return (
    <section className="border-border bg-surface w-full max-w-md rounded-2xl border p-6 shadow-(--shadow-soft) sm:p-8">
      <div className="mb-8">
        <p className="text-brand text-sm font-semibold">Get started</p>

        <h1 className="text-foreground mt-2 text-2xl font-bold tracking-tight">
          Create your account
        </h1>

        <p className="text-muted mt-2 text-sm leading-6">
          Register to discover events and book tickets.
        </p>
      </div>

      <RegisterForm />

      <Link
        href={APP_ROUTES.home}
        className="text-muted hover:text-foreground mt-5 block text-center text-sm"
      >
        Back to home
      </Link>
    </section>
  );
}
