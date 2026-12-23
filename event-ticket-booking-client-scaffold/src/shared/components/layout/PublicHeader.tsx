import Link from 'next/link';
import { APP_ROUTES } from '@/shared/constants/routes';
import { Button } from '@/shared/components/ui/Button';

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

          <Link href={APP_ROUTES.login}>
            <Button variant="outline" size="sm">
              Log in
            </Button>
          </Link>

          <Link href={APP_ROUTES.register}>
            <Button size="sm">Get Started</Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
