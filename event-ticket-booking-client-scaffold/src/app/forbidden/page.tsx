import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { APP_ROUTES } from '@/shared/constants/routes';

export default function ForbiddenPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-12">
      <section className="w-full max-w-md rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-red-500/10 text-red-500"><ShieldAlert size={28} aria-hidden="true" /></span>
        <h1 className="mt-5 text-2xl font-semibold text-foreground">Access denied</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Your account does not have permission to open this page. If you believe this is a mistake, contact the event platform administrator.</p>
        <Link href={APP_ROUTES.dashboard} className="mt-6 inline-flex items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-brand-foreground transition hover:opacity-90">Go to my dashboard</Link>
      </section>
    </main>
  );
}
