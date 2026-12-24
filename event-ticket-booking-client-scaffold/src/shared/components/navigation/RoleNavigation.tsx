'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, LayoutDashboard, Ticket, CreditCard, Users, PlusCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { UserRole } from '@/shared/types/domain.types';
import { APP_ROUTES } from '@/shared/constants/routes';

interface Item { label: string; href: string; icon: LucideIcon }
const menus: Record<UserRole, Item[]> = {
  ATTENDEE: [
    { label: 'Dashboard', href: APP_ROUTES.attendee.dashboard, icon: LayoutDashboard },
    { label: 'Bookings', href: APP_ROUTES.attendee.bookings, icon: CalendarDays },
    { label: 'Tickets', href: APP_ROUTES.attendee.tickets, icon: Ticket },
    { label: 'Payments', href: APP_ROUTES.attendee.payments, icon: CreditCard },
  ],
  ORGANIZER: [
    { label: 'Dashboard', href: APP_ROUTES.organizer.dashboard, icon: LayoutDashboard },
    { label: 'My Events', href: APP_ROUTES.organizer.events, icon: CalendarDays },
    { label: 'Create Event', href: APP_ROUTES.organizer.createEvent, icon: PlusCircle },
  ],
  ADMIN: [
    { label: 'Dashboard', href: APP_ROUTES.admin.dashboard, icon: LayoutDashboard },
    { label: 'Users', href: APP_ROUTES.admin.users, icon: Users },
    { label: 'Events', href: APP_ROUTES.admin.events, icon: CalendarDays },
    { label: 'Bookings', href: APP_ROUTES.admin.bookings, icon: Ticket },
    { label: 'Payments', href: APP_ROUTES.admin.payments, icon: CreditCard },
  ],
};

export function RoleNavigation({ role, onNavigate, compact = false }: { role: UserRole; onNavigate?: () => void; compact?: boolean }) {
  const pathname = usePathname();
  const items = menus[role];
  return (
    <nav aria-label="Main navigation" className={compact ? 'grid gap-1 ' + (role === 'ADMIN' ? 'grid-cols-5' : 'grid-cols-4') : 'space-y-1'}>
      {items.map(({ label, href, icon: Icon }) => {
        const nested = pathname.startsWith(href + '/');
        const childActive = items.some((item) => item.href.length > href.length && item.href.startsWith(href + '/') && (pathname === item.href || pathname.startsWith(item.href + '/')));
        const active = pathname === href || (nested && !childActive);
        const classes = compact
          ? 'flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium ' + (active ? 'bg-brand/10 text-brand' : 'text-muted hover:bg-surface-muted')
          : 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ' + (active ? 'bg-brand/10 font-semibold text-brand' : 'text-muted hover:bg-surface-muted hover:text-foreground');
        return <Link key={href} href={href} onClick={onNavigate} aria-current={active ? 'page' : undefined} className={classes}><Icon size={compact ? 20 : 18} aria-hidden="true" /><span className={compact ? 'max-w-full truncate' : ''}>{label}</span></Link>;
      })}
    </nav>
  );
}
