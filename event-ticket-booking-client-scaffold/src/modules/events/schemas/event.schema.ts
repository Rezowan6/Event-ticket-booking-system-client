import { z } from 'zod';
import { EVENT_CATEGORIES } from '../config/event-categories';
import { zonedDateTimeToIso } from '../utils/event-form.utils';

const categoryValues = EVENT_CATEGORIES.map((category) => category.value) as unknown as [
  (typeof EVENT_CATEGORIES)[number]['value'],
  ...(typeof EVENT_CATEGORIES)[number]['value'][],
];

export const eventFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Event title is required.'),
    category: z.enum(categoryValues, { error: 'Choose an event category.' }),
    description: z.string().trim().min(1, 'Event description is required.'),
    venue: z.string().trim().min(1, 'Venue is required.'),
    city: z.string().trim().min(1, 'City is required.'),
    startsAt: z.string().min(1, 'Start date and time are required.'),
    endsAt: z.string().min(1, 'End date and time are required.'),
    timezone: z.string().trim().min(1, 'Timezone is required.'),
    imageUrl: z.union([z.url('Enter a valid image URL.'), z.literal('')]).optional(),
  })
  .superRefine((values, context) => {
    if (!values.startsAt || !values.endsAt || !values.timezone) return;
    try {
      new Intl.DateTimeFormat('en', { timeZone: values.timezone });
    } catch {
      context.addIssue({ code: 'custom', path: ['timezone'], message: 'Enter a valid IANA timezone, such as Asia/Dhaka.' });
      return;
    }

    let start: number;
    let end: number;
    try {
      start = new Date(zonedDateTimeToIso(values.startsAt, values.timezone)).getTime();
    } catch (error) {
      context.addIssue({ code: 'custom', path: ['startsAt'], message: error instanceof Error ? error.message : 'Enter a valid start time.' });
      return;
    }
    try {
      end = new Date(zonedDateTimeToIso(values.endsAt, values.timezone)).getTime();
    } catch (error) {
      context.addIssue({ code: 'custom', path: ['endsAt'], message: error instanceof Error ? error.message : 'Enter a valid end time.' });
      return;
    }
    if (end <= start) context.addIssue({ code: 'custom', path: ['endsAt'], message: 'End date and time must be after the start.' });
  });

export type EventFormValues = z.infer<typeof eventFormSchema>;
