import { CalendarDays, ShieldCheck, Ticket } from 'lucide-react';
import type { UserRole } from '@/shared/types/domain.types';

const copy: Record<UserRole, { label: string; title: string; description: string }> = {
  ATTENDEE: {
    label: 'Attendee workspace',
    title: 'Your next experience starts here.',
    description:
      'Explore events, keep track of bookings, and access issued tickets from one place.',
  },
  ORGANIZER: {
    label: 'Organizer workspace',
    title: 'Bring your events to life.',
    description:
      'Create and manage events. Event and ticket tools will appear as their feature modules are implemented.',
  },
  ADMIN: {
    label: 'Administration',
    title: 'Platform overview.',
    description:
      'Manage platform access and monitor the system. Administrative actions remain server-authorized.',
  },
};

const icons = { ATTENDEE: Ticket, ORGANIZER: CalendarDays, ADMIN: ShieldCheck };
export function RoleDashboardWelcome({ role, name }: { role: UserRole; name: string }) {
  const item = copy[role];
  const Icon = icons[role];
  return (
    <section className="space-y-6">
      <div>
        <p className="text-brand text-xs font-bold tracking-[0.18em] uppercase">{item.label}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Welcome back, {name}
        </h1>
        <p className="text-muted mt-2 max-w-2xl text-sm leading-6">{item.description}</p>
      </div>
      <div className="border-border bg-surface rounded-3xl border p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <div className="flex items-start gap-4">
          <span className="bg-brand/10 text-brand grid size-12 shrink-0 place-items-center rounded-2xl">
            <Icon size={23} />
          </span>
          <div>
            <h2 className="text-lg font-semibold">{item.title}</h2>
            <p className="text-muted mt-2 text-sm leading-6">
              Live dashboard metrics and records will be displayed only after integration with the
              corresponding backend endpoints.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
