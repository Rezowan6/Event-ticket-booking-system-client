import { ArrowUpRight, CalendarDays, ShieldCheck, Ticket } from 'lucide-react';
import { ThemeToggle } from '@/shared/components/theme/ThemeToggle';

const foundations = [
  {
    icon: CalendarDays,
    title: 'Discover events',
    description: 'Browse published events with search, filters, and clear event details.',
  },
  {
    icon: Ticket,
    title: 'Book with confidence',
    description: 'Reserve tickets through a secure, server-verified checkout flow.',
  },
  {
    icon: ShieldCheck,
    title: 'Manage every role',
    description: 'Separate attendee, organizer, and administrator experiences.',
  },
];

export default function HomePage() {
  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-48 -z-10 size-[34rem] rounded-full bg-brand/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-64 -left-40 -z-10 size-[34rem] rounded-full bg-accent/10 blur-3xl"
      />

      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8 lg:px-10">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-2xl bg-brand text-brand-foreground shadow-lg shadow-brand/20">
            <Ticket aria-hidden="true" size={20} strokeWidth={2.4} />
          </span>
          <div>
            <p className="text-sm font-bold tracking-tight text-foreground">Event Ticket Booking</p>
            <p className="text-xs text-muted">Find your next experience</p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <section className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-14 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-20">
        <div className="max-w-3xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-4 py-2 text-xs font-semibold tracking-wide text-brand">
            <span className="size-2 rounded-full bg-accent" />
            PHASE 0–1 FOUNDATION
          </div>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.08] tracking-[-0.055em] text-foreground sm:text-6xl lg:text-7xl">
            Events worth
            <span className="block text-brand">showing up for.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-muted sm:text-lg">
            A thoughtfully designed place to discover live experiences, book tickets, and manage
            events. The application foundation is ready; feature modules will be added phase by
            phase against the server API contract.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-brand-foreground shadow-lg shadow-brand/20">
              App foundation ready
              <ArrowUpRight aria-hidden="true" size={16} />
            </span>
            <span className="rounded-xl border border-border bg-surface px-5 py-3 text-sm font-medium text-muted">
              Event discovery is next
            </span>
          </div>
          <p className="mt-5 text-xs text-muted">
            No demo bookings, prices, or dashboard statistics are shown before real API integration.
          </p>
        </div>

        <div className="relative">
          <div className="rounded-[2rem] border border-border bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-7">
            <div className="flex items-center justify-between border-b border-border pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  Platform foundation
                </p>
                <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                  Built for three roles
                </h2>
              </div>
              <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-muted">
                App Router
              </span>
            </div>
            <div className="space-y-3 pt-5">
              {foundations.map(({ icon: Icon, title, description }, index) => (
                <article
                  className="flex gap-4 rounded-2xl border border-border bg-background p-4 sm:p-5"
                  key={title}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand">
                    <Icon aria-hidden="true" size={21} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold tabular-nums text-accent">
                        0{index + 1}
                      </span>
                      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
                  </div>
                </article>
              ))}
            </div>
            <p className="mt-5 text-xs leading-5 text-muted">
              Authorization, inventory, booking status, and payment confirmation remain controlled
              by the Express backend.
            </p>
          </div>
          <div className="absolute -bottom-5 -right-4 -z-10 h-24 w-28 rounded-3xl bg-accent/20 blur-2xl" />
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-7xl flex-col gap-2 border-t border-border px-5 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
        <span>Event Ticket Booking System</span>
        <span>Next.js · TypeScript · Tailwind CSS · TanStack Query</span>
      </footer>
    </main>
  );
}
