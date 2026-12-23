import { z } from 'zod';

export const MAX_TICKETS_PER_BOOKING = 10;
export const MAX_DISTINCT_TICKET_TYPES_PER_BOOKING = 10;

export const createBookingSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            ticketTypeId: z.string().uuid('Invalid ticket type.'),
            quantity: z.number().int().min(1).max(MAX_TICKETS_PER_BOOKING),
          })
          .strict(),
      )
      .min(1, 'Select at least one ticket.')
      .max(MAX_DISTINCT_TICKET_TYPES_PER_BOOKING),
  })
  .strict()
  .superRefine((value, context) => {
    const ticketTypeIds = value.items.map((item) => item.ticketTypeId);
    if (new Set(ticketTypeIds).size !== ticketTypeIds.length) {
      context.addIssue({
        code: 'custom',
        path: ['items'],
        message: 'Each ticket type can only be selected once.',
      });
    }

    const totalQuantity = value.items.reduce((total, item) => total + item.quantity, 0);
    if (totalQuantity > MAX_TICKETS_PER_BOOKING) {
      context.addIssue({
        code: 'custom',
        path: ['items'],
        message: `You can book up to ${MAX_TICKETS_PER_BOOKING} tickets per checkout.`,
      });
    }
  });

export type CheckoutFormValues = z.infer<typeof createBookingSchema>;
