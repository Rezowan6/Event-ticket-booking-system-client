import { z } from 'zod';
import { parseMajorToMinorUnits } from '@/shared/utils/money';
import { zonedDateTimeToIso } from '../utils/event-form.utils';

const MAX_INTEGER_AMOUNT = 2_147_483_647;

export const ticketTypeFormSchema = z.object({
  name: z.string().trim().min(2, 'Ticket name must contain at least 2 characters.').max(120),
  description: z.string().trim().max(5_000, 'Description cannot exceed 5,000 characters.'),
  price: z.string().trim().min(1, 'Ticket price is required.'),
  currency: z.string().trim().regex(/^[a-zA-Z]{3}$/, 'Enter a 3-letter ISO currency code.'),
  totalQuantity: z.string().trim().regex(/^\d+$/, 'Enter a whole-number capacity.').transform(Number)
    .pipe(z.number().int().min(1, 'At least one ticket is required.').max(MAX_INTEGER_AMOUNT)),
  salesStartAt: z.string(),
  salesEndAt: z.string(),
  isActive: z.boolean(),
});

export type TicketTypeFormValues = z.input<typeof ticketTypeFormSchema>;
export type ValidatedTicketTypeFormValues = z.output<typeof ticketTypeFormSchema>;

export function buildTicketTypeFormSchema(options: {
  eventStartsAt: string;
  timezone: string;
  committedQuantity: number;
  editing: boolean;
}) {
  return ticketTypeFormSchema.superRefine((values, context) => {
    let priceAmount: number;
    try {
      priceAmount = parseMajorToMinorUnits(values.price, values.currency);
    } catch (error) {
      context.addIssue({
        code: 'custom',
        path: ['price'],
        message: error instanceof Error ? error.message : 'Enter a valid price.',
      });
      priceAmount = -1;
    }
    if (priceAmount > MAX_INTEGER_AMOUNT) {
      context.addIssue({ code: 'custom', path: ['price'], message: 'Price is outside the supported amount range.' });
    }

    try {
      new Intl.NumberFormat('en', { style: 'currency', currency: values.currency.toUpperCase() });
    } catch {
      context.addIssue({ code: 'custom', path: ['currency'], message: 'Enter a valid ISO 4217 currency code.' });
      return;
    }

    if (values.totalQuantity < options.committedQuantity) {
      context.addIssue({
        code: 'custom',
        path: ['totalQuantity'],
        message: `Capacity cannot be lower than ${options.committedQuantity} reserved plus sold tickets.`,
      });
    }

    const eventStart = new Date(options.eventStartsAt).getTime();
    let salesStart: number | undefined;
    let salesEnd: number | undefined;

    try {
      if (values.salesStartAt) salesStart = new Date(zonedDateTimeToIso(values.salesStartAt, options.timezone)).getTime();
      if (values.salesEndAt) salesEnd = new Date(zonedDateTimeToIso(values.salesEndAt, options.timezone)).getTime();
    } catch (error) {
      context.addIssue({
        code: 'custom',
        path: values.salesStartAt ? ['salesStartAt'] : ['salesEndAt'],
        message: error instanceof Error ? error.message : 'Enter a valid sales date and time.',
      });
      return;
    }

    if (salesStart !== undefined && salesStart >= eventStart) {
      context.addIssue({ code: 'custom', path: ['salesStartAt'], message: 'Sales must start before the event begins.' });
    }
    if (salesEnd !== undefined && salesEnd > eventStart) {
      context.addIssue({ code: 'custom', path: ['salesEndAt'], message: 'Sales must end no later than the event start.' });
    }
    if (salesStart !== undefined && salesEnd !== undefined && salesEnd <= salesStart) {
      context.addIssue({ code: 'custom', path: ['salesEndAt'], message: 'Sales end must be after sales start.' });
    }
    if (!options.editing && salesEnd !== undefined && salesEnd <= Date.now()) {
      context.addIssue({ code: 'custom', path: ['salesEndAt'], message: 'Sales end must be in the future.' });
    }
  });
}
