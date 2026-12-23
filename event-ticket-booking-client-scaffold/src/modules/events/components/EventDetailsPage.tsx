'use client';

import Link from 'next/link';
import { CalendarDays, Clock3, MapPin } from 'lucide-react';
import { usePublicEvent, usePublicTicketTypes } from '../hooks/use-public-events';
import { BookingCheckoutPanel } from '@/modules/booking/components/BookingCheckoutPanel';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { Badge } from '@/shared/components/ui/Badge';

function formatDate(value: string, timezone: string): string {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: timezone,
  }).format(new Date(value));
}

export function EventDetailsPage({ eventId }: { eventId: string }) {
  const eventQuery = usePublicEvent(eventId);
  const ticketQuery = usePublicTicketTypes(eventId);
  if (eventQuery.isPending) return <PageLoader label="Loading event details..." />;
  if (eventQuery.isError)
    return (
      <ErrorState
        title="Unable to load this event"
        message={eventQuery.error.message}
        onRetry={() => void eventQuery.refetch()}
      />
    );

  const event = eventQuery.data;
  const tickets = ticketQuery.data ?? [];
  const imageStyle = event.imageUrl
    ? {
        backgroundImage:
          'linear-gradient(180deg, rgb(0 0 0 / 0.08), rgb(0 0 0 / 0.6)), url(' +
          JSON.stringify(event.imageUrl) +
          ')',
      }
    : undefined;

  return (
    <div className="space-y-8">
      <Link href="/events" className="text-brand text-sm font-semibold hover:underline">
        ← All events
      </Link>
      <section className="border-border bg-surface overflow-hidden rounded-3xl border">
        <div
          className="from-brand/30 via-accent/15 to-surface-muted flex min-h-64 items-end bg-linear-to-br bg-cover bg-center p-6 sm:min-h-96 sm:p-10"
          style={imageStyle}
        >
          <div className="max-w-3xl space-y-3">
            <Badge variant="info">{event.category}</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-white drop-shadow sm:text-5xl">
              {event.title}
            </h1>
          </div>
        </div>
        <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <div className="text-muted flex flex-wrap gap-4 text-sm">
              <span className="flex items-center gap-2">
                <CalendarDays size={17} />
                {formatDate(event.startsAt, event.timezone)}
              </span>
              <span className="flex items-center gap-2">
                <Clock3 size={17} />
                Ends {formatDate(event.endsAt, event.timezone)}
              </span>
              <span className="flex items-center gap-2">
                <MapPin size={17} />
                {event.venue}, {event.city}
              </span>
            </div>
            <div>
              <h2 className="text-foreground text-lg font-semibold">About this event</h2>
              <p className="text-muted mt-3 text-sm leading-7 whitespace-pre-line">
                {event.description}
              </p>
            </div>
            {event.organizer?.name ? (
              <p className="text-muted text-sm">
                Organized by{' '}
                <span className="text-foreground font-semibold">{event.organizer.name}</span>
              </p>
            ) : null}
          </div>
          <BookingCheckoutPanel
            eventId={event.id}
            eventStartsAt={event.startsAt}
            eventTimezone={event.timezone}
            tickets={tickets}
            isLoading={ticketQuery.isPending}
            loadError={ticketQuery.isError ? ticketQuery.error : null}
            onRetryAvailability={() => ticketQuery.refetch().then(() => undefined)}
          />
        </div>
      </section>
    </div>
  );
}
