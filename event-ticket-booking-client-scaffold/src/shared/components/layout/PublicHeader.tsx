import Link from 'next/link';
import { APP_ROUTES } from '@/shared/constants/routes';

export function PublicHeader() {
  return (
    <header className="border-border bg-surface/90 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href={APP_ROUTES.home} className="text-foreground text-lg font-bold tracking-tight">
          Event<span className="text-brand">ly</span>
        </Link>

        <nav aria-label="Public navigation" className="flex flex-wrap items-center gap-4">
          <Link
            href={APP_ROUTES.events}
            className="text-muted hover:text-foreground text-sm font-medium"
          >
            Explore Events
          </Link>

          <Link
            href={APP_ROUTES.login}
            className="border-border text-foreground hover:bg-surface-muted rounded-xl border px-3 py-2 text-sm font-semibold"
          >
            Log in
          </Link>

          <Link
            href={APP_ROUTES.register}
            className="bg-brand text-brand-foreground rounded-xl px-3 py-2 text-sm font-semibold hover:opacity-90"
          >
            Get Started
          </Link>
        </nav>
      </div>
    </header>
  );
}
