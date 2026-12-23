import Link from 'next/link';
import { APP_ROUTES } from '@/shared/constants/routes';

export function PublicFooter() {
  return (
    <footer className="border-border bg-surface border-t">
      <div className="text-muted mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} Evently. All rights reserved.</p>

        <Link href={APP_ROUTES.events} className="hover:text-foreground">
          Discover events
        </Link>
      </div>
    </footer>
  );
}
