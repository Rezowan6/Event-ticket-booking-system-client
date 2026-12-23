# Phase 7 — Public Landing & Event Discovery

## Scope

- Public event discovery uses the server's published-event endpoint only.
- URL-backed search, city, category, date range, availability, sorting and pagination.
- Server-side prefetch + TanStack Query hydration for event lists and details.
- Public event detail and currently-on-sale ticket type display.
- Loading, empty, error, retry and not-found states.
- Complete Phase 6 navigation polish: forbidden route, authenticated breadcrumbs and nested route active state.

## API contract used

- GET /api/v1/events
- GET /api/v1/events/:eventId
- GET /api/v1/events/:eventId/ticket-types

The client does not send organizer IDs, event status, inventory updates or prices to booking endpoints. Ticket prices and availability are display-only here; booking checkout is a later phase and the server remains authoritative.

## Query behavior

- List pagination metadata is read from the API envelope's meta field.
- Public list query keys include normalized filter and pagination values.
- Public SSR data is cached for 60 seconds; ticket type SSR data for 30 seconds.
- Client query cache uses the existing global QueryClient defaults.
- Search is debounced and filters update the URL so links are shareable.

## Verification

Run locally from event-ticket-booking-client-scaffold:

```bash
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
```

No successful local build/test claim is made until these commands run in the project environment.
