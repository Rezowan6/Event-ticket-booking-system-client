export const queryKeys = {
  all: ['event-ticket-booking'] as const,

  auth: {
    all: ['auth'] as const,
    me: () => [...queryKeys.auth.all, 'me'] as const,
  },

  users: {
    all: ['users'] as const,
    me: () => [...queryKeys.users.all, 'me'] as const,
    adminList: (params?: unknown) => [...queryKeys.users.all, 'admin', params] as const,
  },

  dashboard: {
    all: ['dashboard'] as const,
    me: () => [...queryKeys.dashboard.all, 'me'] as const,
  },

  adminEvents: {
    all: ['admin-events'] as const,
    lists: () => [...queryKeys.adminEvents.all, 'list'] as const,
    list: (params?: unknown) => [...queryKeys.adminEvents.lists(), params] as const,
  },

  adminBookings: {
    all: ['admin-bookings'] as const,
    lists: () => [...queryKeys.adminBookings.all, 'list'] as const,
    list: (params?: unknown) => [...queryKeys.adminBookings.lists(), params] as const,
  },

  events: {
    all: ['events'] as const,
    lists: () => [...queryKeys.events.all, 'list'] as const,
    list: (params?: unknown) => [...queryKeys.events.lists(), params] as const,
    details: () => [...queryKeys.events.all, 'detail'] as const,
    detail: (eventId: string) => [...queryKeys.events.details(), eventId] as const,
  },

  organizerEvents: {
    all: ['organizer-events'] as const,
    lists: () => [...queryKeys.organizerEvents.all, 'list'] as const,
    list: (params?: unknown) => [...queryKeys.organizerEvents.lists(), params] as const,
    detail: (eventId: string) => [...queryKeys.organizerEvents.all, 'detail', eventId] as const,
  },

  ticketTypes: {
    all: ['ticket-types'] as const,
    byEvent: (eventId: string) => [...queryKeys.ticketTypes.all, 'event', eventId] as const,
    organizerByEvent: (eventId: string) =>
      [...queryKeys.ticketTypes.all, 'organizer-event', eventId] as const,
  },

  bookings: {
    all: ['bookings'] as const,
    mineLists: () => [...queryKeys.bookings.all, 'mine'] as const,
    mine: (params?: unknown) => [...queryKeys.bookings.mineLists(), params] as const,
    detail: (bookingId: string) => [...queryKeys.bookings.all, 'detail', bookingId] as const,
    checkoutReturn: (bookingId: string, sessionId: string) =>
      [...queryKeys.bookings.all, 'checkout-return', bookingId, sessionId] as const,
  },

  payments: {
    all: ['payments'] as const,
    mine: (params?: unknown) => [...queryKeys.payments.all, 'mine', params] as const,
    adminList: (params?: unknown) => [...queryKeys.payments.all, 'admin', params] as const,
    paymentReview: (bookingId: string) => [...queryKeys.payments.all, 'review', bookingId] as const,
  },

  tickets: {
    all: ['tickets'] as const,
    mine: (params?: unknown) => [...queryKeys.tickets.all, 'mine', params] as const,
    detail: (ticketId: string) => [...queryKeys.tickets.all, 'detail', ticketId] as const,
    eventList: (eventId: string, params?: unknown) =>
      [...queryKeys.tickets.all, 'event', eventId, params] as const,
  },
} as const;
