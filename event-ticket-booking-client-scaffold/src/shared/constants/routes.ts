export const APP_ROUTES = {
  home: '/', events: '/events', login: '/login', register: '/register',
  dashboard: '/dashboard', forbidden: '/forbidden',
  attendee: { dashboard: '/attendee/dashboard', bookings: '/attendee/bookings', tickets: '/attendee/tickets', payments: '/attendee/payments' },
  organizer: { dashboard: '/organizer/dashboard', events: '/organizer/events', createEvent: '/organizer/events/new', event: (eventId: string) => `/organizer/events/${encodeURIComponent(eventId)}`, eventCheckIn: (eventId: string) => `/organizer/events/${encodeURIComponent(eventId)}/check-in`, editEvent: (eventId: string) => `/organizer/events/${encodeURIComponent(eventId)}/edit` },
  admin: { dashboard: '/admin/dashboard', users: '/admin/users', events: '/admin/events', bookings: '/admin/bookings', payments: '/admin/payments' },
} as const;