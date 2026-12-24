const encode = (value: string) => encodeURIComponent(value);

export const API_ENDPOINTS = {
  health: '/health',

  auth: {
    register: '/auth/register',
    login: '/auth/login',
    google: '/auth/google',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    me: '/auth/me',
  },

  users: {
    me: '/users/me',
    adminList: '/admin/users',
    adminRole: (userId: string) => `/admin/users/${encode(userId)}/role`,
    adminStatus: (userId: string) => `/admin/users/${encode(userId)}/status`,
  },

  dashboard: {
    me: '/dashboard/me',
  },

  events: {
    list: '/events',
    adminList: '/admin/events',
    detail: (eventId: string) => `/events/${encode(eventId)}`,
    create: '/events',
    update: (eventId: string) => `/events/${encode(eventId)}`,
    delete: (eventId: string) => `/events/${encode(eventId)}`,
    publish: (eventId: string) => `/events/${encode(eventId)}/publish`,
    cancel: (eventId: string) => `/events/${encode(eventId)}/cancel`,
  },

  organizer: {
    events: '/organizer/events',
    event: (eventId: string) => `/organizer/events/${encode(eventId)}`,
    ticketTypes: (eventId: string) => `/organizer/events/${encode(eventId)}/ticket-types`,
  },

  ticketTypes: {
    publicByEvent: (eventId: string) => `/events/${encode(eventId)}/ticket-types`,
    create: (eventId: string) => `/events/${encode(eventId)}/ticket-types`,
    update: (ticketTypeId: string) => `/ticket-types/${encode(ticketTypeId)}`,
    delete: (ticketTypeId: string) => `/ticket-types/${encode(ticketTypeId)}`,
  },

  bookings: {
    checkout: '/bookings/checkout',
    mine: '/bookings/me',
    adminList: '/admin/bookings',
    detail: (bookingId: string) => `/bookings/${encode(bookingId)}`,
    cancel: (bookingId: string) => `/bookings/${encode(bookingId)}/cancel`,
  },

  payments: {
    mine: '/payments/me',
    adminList: '/admin/payments',
    paymentReview: (bookingId: string) => `/admin/bookings/${encode(bookingId)}/payment-review`,
    refund: (bookingId: string) => `/admin/bookings/${encode(bookingId)}/refund`,
  },

  tickets: {
    mine: '/tickets/me',
    detail: (ticketId: string) => `/tickets/${encode(ticketId)}`,
    eventList: (eventId: string) => `/events/${encode(eventId)}/tickets`,
    checkIn: (eventId: string) => `/events/${encode(eventId)}/check-in`,
    checkIn: (eventId: string) => `/events/${encode(eventId)}/check-in`,
  },
} as const;
