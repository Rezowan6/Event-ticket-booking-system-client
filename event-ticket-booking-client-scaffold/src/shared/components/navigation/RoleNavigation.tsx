'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  Ticket,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { UserRole } from '@/shared/types/domain.types';
import { APP_ROUTES } from '@/shared/constants/routes';

interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const navigation: Record<UserRole, NavigationItem[]> = {
  ATTENDEE: [
    { label: 'Dashboard', href: APP_ROUTES.attendee.dashboard, icon: LayoutDashboard },
    { label: 'Explore Events', href: APP_ROUTES.events, icon: CalendarDays },
    { label: 'My Bookings', href: APP_ROUTES.attendee.bookings, icon: Ticket },
    { label: 'My Tickets', href: APP_ROUTES.attendee.tickets, icon: Ticket },
    { label: 'Payments', href: APP_ROUTES.attendee.payments, icon: CreditCard },
  ],

  ORGANIZER: [
    { label: 'Dashboard', href: APP_ROUTES.organizer.dashboard, icon: LayoutDashboard },
    { label: 'My Events', href: APP_ROUTES.organizer.events, icon: CalendarDays },
  ],

  ADMIN: [
    { label: 'Dashboard', href: APP_ROUTES.admin.dashboard, icon: LayoutDashboard },
    { label: 'Users', href: APP_ROUTES.admin.users, icon: Users },
    { label: 'Payments', href: APP_ROUTES.admin.payments, icon: CreditCard },
  ],
};

interface RoleNavigationProps {
  role: UserRole;
  onNavigate?: () => void;
}

export function RoleNavigation({ role, onNavigate }: RoleNavigationProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="space-y-1">
      {navigation[role].map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={[
              'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors',
              active
                ? 'bg-brand text-brand-foreground'
                : 'text-muted hover:bg-surface-muted hover:text-foreground',
            ].join(' ')}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
