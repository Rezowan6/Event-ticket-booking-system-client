import Link from 'next/link';
import { CalendarDays, MapPin } from 'lucide-react';
import { Badge } from '@/shared/components/ui/Badge';
import type { EventSummary } from '@/shared/types/domain.types';

function formatEventDate(value: string, timezone: string): string {
  return new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone,
  }).format(new Date(value));
}

export function EventCard({ event }: { event: EventSummary }) {
  const imageStyle = event.imageUrl
    ? {
        backgroundImage:
          'linear-gradient(180deg, transparent 35%, rgb(0 0 0 / 0.55)), url(' +
          JSON.stringify(event.imageUrl) +
          ')',
      }
    : undefined;

  return (
    <article className="group border-border bg-surface overflow-hidden rounded-2xl border shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={'/events/' + event.id} className="block">
        <div
          aria-label={event.imageUrl ? event.title : undefined}
          role={event.imageUrl ? 'img' : undefined}
          className="from-brand/25 via-accent/15 to-surface-muted relative flex h-48 items-end bg-gradient-to-br bg-cover bg-center p-4"
          style={imageStyle}
        >
          {!event.imageUrl ? (
            <CalendarDays
              className="text-brand/45 absolute top-5 right-5 size-10"
              aria-hidden="true"
            />
          ) : null}
          <Badge variant="info">{event.category}</Badge>
        </div>
        <div className="space-y-3 p-5">
          <h2 className="text-foreground group-hover:text-brand line-clamp-2 min-h-12 text-lg font-semibold">
            {event.title}
          </h2>
          <p className="text-muted flex items-center gap-2 text-sm">
            <MapPin size={15} aria-hidden="true" />
            {event.venue}, {event.city}
          </p>
          <p className="text-foreground flex items-center gap-2 text-sm font-medium">
            <CalendarDays size={15} aria-hidden="true" />
            {formatEventDate(event.startsAt, event.timezone)}
          </p>
          <span className="text-brand inline-flex items-center text-sm font-semibold">
            View event details{' '}
            <span className="ml-1" aria-hidden="true">
              →
            </span>
          </span>
        </div>
      </Link>
    </article>
  );
}
