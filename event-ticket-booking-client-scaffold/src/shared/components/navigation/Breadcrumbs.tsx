'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { APP_ROUTES } from '@/shared/constants/routes';

const labels: Record<string, string> = {
  attendee: 'Attendee',
  organizer: 'Organizer',
  admin: 'Admin',
  dashboard: 'Dashboard',
  events: 'Events',
  bookings: 'Bookings',
  tickets: 'Tickets',
  payments: 'Payments',
  users: 'Users',
  new: 'Create',
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);

  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm">
      <ol className="text-muted flex flex-wrap items-center gap-2">
        <li>
          <Link href={APP_ROUTES.home} className="hover:text-foreground">
            Home
          </Link>
        </li>

        {segments.map((segment, index) => {
          const href = `/${segments.slice(0, index + 1).join('/')}`;
          const label =
            labels[segment] ?? (segment.length > 24 ? 'Details' : segment.replace(/-/g, ' '));

          return (
            <li key={href} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              {index === segments.length - 1 ? (
                <span aria-current="page" className="text-foreground font-medium capitalize">
                  {label}
                </span>
              ) : (
                <Link href={href} className="hover:text-foreground capitalize">
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
