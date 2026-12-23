import Link from 'next/link';
import { ArrowRight, CalendarDays, MapPin, Search, ShieldCheck, Ticket } from 'lucide-react';
import { ThemeToggle } from '@/shared/components/theme/ThemeToggle';
import { APP_ROUTES } from '@/shared/constants/routes';

const highlights = [
  { icon: Search, title: 'Discover events', description: 'Find published events by city, category, date and availability.' },
  { icon: Ticket, title: 'Compare tickets', description: 'Review ticket options and event information before booking.' },
  { icon: ShieldCheck, title: 'Book securely', description: 'Checkout, inventory and payment confirmation are verified by the server.' },
];

export default function HomePage() {
  return (
    <main className="relative isolate flex min-h-screen flex-col overflow-hidden bg-background text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-48 -z-10 size-[34rem] rounded-full bg-brand/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-64 -left-40 -z-10 size-[34rem] rounded-full bg-accent/10 blur-3xl" />
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8 lg:px-10">
        <Link href={APP_ROUTES.home} className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-2xl bg-brand text-brand-foreground shadow-lg shadow-brand/20"><Ticket aria-hidden="true" size={20} /></span><span><span className="block text-sm font-bold tracking-tight">Evently</span><span className="block text-xs text-muted">Find your next experience</span></span></Link>
        <div className="flex items-center gap-3"><Link href={APP_ROUTES.events} className="hidden text-sm font-semibold text-muted hover:text-foreground sm:inline">Explore events</Link><ThemeToggle /></div>
      </header>
      <section className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-14 px-5 pb-20 pt-12 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-20">
        <div className="max-w-3xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-4 py-2 text-xs font-semibold tracking-wide text-brand"><span className="size-2 rounded-full bg-accent" />DISCOVER WHAT&apos;S HAPPENING</div>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.08] tracking-[-0.055em] text-foreground sm:text-6xl lg:text-7xl">Make room for <span className="block text-brand">memorable moments.</span></h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-muted sm:text-lg">Explore concerts, conferences, sports, festivals and more. Find the right event, compare ticket options and get ready for an experience worth remembering.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3"><Link href={APP_ROUTES.events} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-brand-foreground shadow-lg shadow-brand/20 hover:opacity-90">Explore events <ArrowRight size={16} /></Link><Link href={APP_ROUTES.register} className="rounded-xl border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground hover:bg-surface-muted">Create an account</Link></div>
          <div className="mt-8 flex flex-wrap gap-5 text-sm text-muted"><span className="flex items-center gap-2"><CalendarDays size={16} />Upcoming experiences</span><span className="flex items-center gap-2"><MapPin size={16} />Discover by city</span></div>
        </div>
        <div className="rounded-[2rem] border border-border bg-surface p-5 shadow-[var(--shadow-soft)] sm:p-7">
          <div className="border-b border-border pb-5"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Your next experience</p><h2 className="mt-2 text-xl font-semibold tracking-tight">Everything starts with discovery.</h2><p className="mt-2 text-sm leading-6 text-muted">Browse the live event catalogue and choose what feels right.</p></div>
          <div className="space-y-3 pt-5">{highlights.map(({ icon: Icon, title, description }, index) => <article key={title} className="flex gap-4 rounded-2xl border border-border bg-background p-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><Icon size={21} /></span><div><div className="flex items-center gap-2"><span className="text-[11px] font-bold tabular-nums text-accent">0{index + 1}</span><h3 className="text-sm font-semibold">{title}</h3></div><p className="mt-1 text-sm leading-6 text-muted">{description}</p></div></article>)}</div>
        </div>
      </section>
      <footer className="mx-auto flex w-full max-w-7xl flex-col gap-2 border-t border-border px-5 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10"><span>© {new Date().getFullYear()} Evently</span><span>Discover · Compare · Experience</span></footer>
    </main>
  );
}
