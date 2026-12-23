'use client';

import Link from 'next/link';
import { CalendarDays, Clock3, MapPin, Ticket } from 'lucide-react';
import { usePublicEvent, usePublicTicketTypes } from '../hooks/use-public-events';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';

function formatDate(value: string, timezone: string): string {
  return new Intl.DateTimeFormat('en', { dateStyle: 'full', timeStyle: 'short', timeZone: timezone }).format(new Date(value));
}
function formatPrice(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency: currency.toUpperCase() }).format(amount / 100);
  } catch {
    return (amount / 100).toFixed(2) + ' ' + currency.toUpperCase();
  }
}

export function EventDetailsPage({ eventId }: { eventId: string }) {
  const eventQuery = usePublicEvent(eventId);
  const ticketQuery = usePublicTicketTypes(eventId);
  if (eventQuery.isPending) return <PageLoader label="Loading event details..." />;
  if (eventQuery.isError) return <ErrorState title="Unable to load this event" message={eventQuery.error.message} onRetry={() => void eventQuery.refetch()} />;

  const event = eventQuery.data;
  const tickets = ticketQuery.data ?? [];
  const imageStyle = event.imageUrl
    ? { backgroundImage: 'linear-gradient(180deg, rgb(0 0 0 / 0.08), rgb(0 0 0 / 0.6)), url(' + JSON.stringify(event.imageUrl) + ')' }
    : undefined;

  return (
    <div className="space-y-8">
      <Link href="/events" className="text-sm font-semibold text-brand hover:underline">← All events</Link>
      <section className="overflow-hidden rounded-3xl border border-border bg-surface">
        <div className="flex min-h-64 items-end bg-gradient-to-br from-brand/30 via-accent/15 to-surface-muted bg-cover bg-center p-6 sm:min-h-96 sm:p-10" style={imageStyle}>
          <div className="max-w-3xl space-y-3"><Badge variant="info">{event.category}</Badge><h1 className="text-3xl font-semibold tracking-tight text-white drop-shadow sm:text-5xl">{event.title}</h1></div>
        </div>
        <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            <div className="flex flex-wrap gap-4 text-sm text-muted">
              <span className="flex items-center gap-2"><CalendarDays size={17} />{formatDate(event.startsAt, event.timezone)}</span>
              <span className="flex items-center gap-2"><Clock3 size={17} />Ends {formatDate(event.endsAt, event.timezone)}</span>
              <span className="flex items-center gap-2"><MapPin size={17} />{event.venue}, {event.city}</span>
            </div>
            <div><h2 className="text-lg font-semibold text-foreground">About this event</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">{event.description}</p></div>
            {event.organizer?.name ? <p className="text-sm text-muted">Organized by <span className="font-semibold text-foreground">{event.organizer.name}</span></p> : null}
          </div>
          <aside className="h-fit rounded-2xl border border-border bg-background p-5">
            <div className="flex items-center gap-2"><Ticket className="text-brand" size={19} /><h2 className="font-semibold text-foreground">Tickets</h2></div>
            {ticketQuery.isPending ? <p className="mt-4 text-sm text-muted">Loading ticket options...</p> : null}
            {ticketQuery.isError ? <ErrorState title="Ticket options unavailable" message={ticketQuery.error.message} onRetry={() => void ticketQuery.refetch()} /> : null}
            {ticketQuery.isSuccess && tickets.length === 0 ? <p className="mt-4 text-sm leading-6 text-muted">No ticket types are currently on sale for this event.</p> : null}
            {ticketQuery.isSuccess && tickets.length > 0 ? <div className="mt-4 space-y-3">{tickets.map((ticket) => <div key={ticket.id} className="rounded-xl border border-border bg-surface p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold text-foreground">{ticket.name}</h3>{ticket.description ? <p className="mt-1 text-xs leading-5 text-muted">{ticket.description}</p> : null}</div><span className="whitespace-nowrap text-sm font-bold text-foreground">{formatPrice(ticket.priceAmount, ticket.currency)}</span></div><p className="mt-3 text-xs text-muted">{ticket.availableQuantity > 0 ? ticket.availableQuantity + ' available' : 'Currently sold out'}</p></div>)}</div> : null}
            <p className="mt-4 text-xs leading-5 text-muted">Ticket reservations and final availability are verified by the server during checkout.</p>
            <Button className="mt-5 w-full" disabled>Booking will be available in the next phase</Button>
          </aside>
        </div>
      </section>
    </div>
  );
}
