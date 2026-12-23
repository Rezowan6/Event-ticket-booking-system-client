import type { CreateEventRequest, OrganizerEvent } from '@/shared/types/domain.types';
import type { EventFormValues } from '../schemas/event.schema';

function getZonedParts(date: Date, timeZone: string): Record<string, number> {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date);
  return Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, Number(part.value)]));
}

export function zonedDateTimeToIso(value: string, timeZone: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new RangeError('Enter a valid date and time.');
  const [, year, month, day, hour, minute] = match.map(Number);
  const targetUtc = Date.UTC(year, month - 1, day, hour, minute);
  let timestamp = targetUtc;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = getZonedParts(new Date(timestamp), timeZone);
    const representedUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
    const difference = representedUtc - targetUtc;
    if (difference === 0) return new Date(timestamp).toISOString();
    timestamp -= difference;
  }
  const resolved = getZonedParts(new Date(timestamp), timeZone);
  if (resolved.year !== year || resolved.month !== month || resolved.day !== day || resolved.hour !== hour || resolved.minute !== minute) {
    throw new RangeError('This local time is invalid in the selected timezone. Choose another time.');
  }
  return new Date(timestamp).toISOString();
}

export function toLocalDateTimeInput(value?: string | null, timeZone = 'UTC'): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const parts = getZonedParts(date, timeZone);
  return `${String(parts.year).padStart(4, '0')}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}T${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}`;
}

export function toEventFormValues(event?: OrganizerEvent): EventFormValues {
  const timezone = event?.timezone ?? 'UTC';
  return {
    title: event?.title ?? '',
    category: event?.category ?? 'other',
    description: event?.description ?? '',
    venue: event?.venue ?? '',
    city: event?.city ?? '',
    startsAt: toLocalDateTimeInput(event?.startsAt, timezone),
    endsAt: toLocalDateTimeInput(event?.endsAt, timezone),
    timezone,
    imageUrl: event?.imageUrl ?? '',
  };
}

export function toEventRequest(values: EventFormValues): CreateEventRequest {
  return {
    title: values.title.trim(),
    category: values.category,
    description: values.description.trim(),
    venue: values.venue.trim(),
    city: values.city.trim(),
    startsAt: zonedDateTimeToIso(values.startsAt, values.timezone),
    endsAt: zonedDateTimeToIso(values.endsAt, values.timezone),
    timezone: values.timezone.trim(),
    ...(values.imageUrl?.trim() ? { imageUrl: values.imageUrl.trim() } : {}),
  };
}

export function getBrowserTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}
