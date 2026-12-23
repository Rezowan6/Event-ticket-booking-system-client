export const APP_ROUTES = {
  home: '/',
  events: '/events',
  login: '/login',
  register: '/register',

  attendee: {
    dashboard: '/attendee/dashboard',
    bookings: '/attendee/bookings',
    tickets: '/attendee/tickets',
    payments: '/attendee/payments',
  },

  organizer: {
    dashboard: '/organizer/dashboard',
    events: '/organizer/events',
    createEvent: '/organizer/events/new',
  },

  admin: {
    dashboard: '/admin/dashboard',
    users: '/admin/users',
    payments: '/admin/payments',
  },
} as const;
