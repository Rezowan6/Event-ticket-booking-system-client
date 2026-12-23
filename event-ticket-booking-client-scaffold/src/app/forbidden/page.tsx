import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { APP_ROUTES } from '@/shared/constants/routes';

export default function ForbiddenPage() {
  return (
    <main className="bg-background grid min-h-screen place-items-center px-5 py-12">
      <section className="border-border bg-surface w-full max-w-md rounded-3xl border p-8 text-center shadow-sm">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-red-500/10 text-red-500">
          <ShieldAlert size={28} aria-hidden="true" />
        </span>
        <h1 className="text-foreground mt-5 text-2xl font-semibold">Access denied</h1>
        <p className="text-muted mt-2 text-sm leading-6">
          Your account does not have permission to open this page. If you believe this is a mistake,
          contact the event platform administrator.
        </p>
        <Link
          href={APP_ROUTES.dashboard}
          className="bg-brand text-brand-foreground mt-6 inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition hover:opacity-90"
        >
          Go to my dashboard
        </Link>
      </section>
    </main>
  );
}
