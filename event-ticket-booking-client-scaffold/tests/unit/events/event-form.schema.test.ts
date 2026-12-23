import { describe, expect, it } from 'vitest';
import { eventFormSchema } from '@/modules/events/schemas/event.schema';
import { zonedDateTimeToIso } from '@/modules/events/utils/event-form.utils';

describe('organizer event form schema', () => {
  const validValues = {
    title: 'Dhaka Developer Conference',
    category: 'conference' as const,
    description: 'A full-day conference for software developers.',
    venue: 'International Convention City',
    city: 'Dhaka',
    startsAt: '2027-03-15T09:00',
    endsAt: '2027-03-15T17:00',
    timezone: 'Asia/Dhaka',
    imageUrl: '',
  };

  it('accepts a valid event and IANA timezone', () => {
    expect(eventFormSchema.safeParse(validValues).success).toBe(true);
  });

  it('rejects an end time that is not after the start time', () => {
    const result = eventFormSchema.safeParse({ ...validValues, endsAt: validValues.startsAt });
    expect(result.success).toBe(false);
  });

  it('rejects invalid timezone names', () => {
    const result = eventFormSchema.safeParse({ ...validValues, timezone: 'Mars/Olympus' });
    expect(result.success).toBe(false);
  });

  it('converts a local time in the selected timezone to UTC', () => {
    expect(zonedDateTimeToIso('2027-03-15T09:00', 'Asia/Dhaka')).toBe('2027-03-15T03:00:00.000Z');
  });
});
