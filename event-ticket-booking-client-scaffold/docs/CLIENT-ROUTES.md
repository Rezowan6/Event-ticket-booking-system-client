# Client Route Map

> Companion plan: `doc/EVENT-TICKET-BOOKING-CLIENT-IMPLEMENTATION-PHASE-PLAN-BN.md`  
> API contract: `doc/API-CONTRACT.md`  
> Backend source checked: `Rezowan6/Event-ticket-booking-system-server`, branch `main`.

## Route principles

- The server's role values are used exactly: `ATTENDEE`, `ORGANIZER`, `ADMIN`.
- Route groups in parentheses are Next.js organization folders and do not appear in the URL.
- Public routes never require a client session.
- Private route guards are a UX layer only. The Express API remains the authorization and ownership source of truth.
- A route marked **Backend blocker** must not call a guessed endpoint or use fabricated data.
- Login and registration do not accept a role selector. Public registration always creates an `ATTENDEE` on the server.

## Public and authentication routes

| URL | Next.js file | Access | Purpose |
|---|---|---|---|
| `/` | `src/app/(public)/page.tsx` | Public | Landing page and event discovery entry point |
| `/events` | `src/app/(public)/events/page.tsx` | Public | Search, filter, sort and paginate published events |
| `/events/[eventId]` | `src/app/(public)/events/[eventId]/page.tsx` | Public | Event details and public ticket types |
| `/login` | `src/app/(auth)/login/page.tsx` | Guest | Email/password and Google login |
| `/register` | `src/app/(auth)/register/page.tsx` | Guest | Attendee registration; no role input |
| `/forbidden` | `src/app/forbidden/page.tsx` | Any | Authenticated user without the required role |

## Attendee routes — `ATTENDEE`

| URL | Next.js file | Access | Backend dependency |
|---|---|---|---|
| `/attendee/dashboard` | `src/app/(attendee)/attendee/dashboard/page.tsx` | `ATTENDEE` | `GET /dashboard/me` |
| `/attendee/bookings` | `src/app/(attendee)/attendee/bookings/page.tsx` | `ATTENDEE` | `GET /bookings/me` |
| `/attendee/bookings/[bookingId]` | `src/app/(attendee)/attendee/bookings/[bookingId]/page.tsx` | `ATTENDEE` + owner | `GET /bookings/:bookingId` |
| `/attendee/tickets` | `src/app/(attendee)/attendee/tickets/page.tsx` | `ATTENDEE` | `GET /tickets/me` |
| `/attendee/payments` | `src/app/(attendee)/attendee/payments/page.tsx` | `ATTENDEE` | `GET /payments/me` |

## Organizer routes — `ORGANIZER`

| URL | Next.js file | Access | Backend dependency |
|---|---|---|---|
| `/organizer/dashboard` | `src/app/(organizer)/organizer/dashboard/page.tsx` | `ORGANIZER` | `GET /dashboard/me` |
| `/organizer/events` | `src/app/(organizer)/organizer/events/page.tsx` | `ORGANIZER` | `GET /organizer/events` |
| `/organizer/events/new` | `src/app/(organizer)/organizer/events/new/page.tsx` | `ORGANIZER` | `POST /events` |
| `/organizer/events/[eventId]` | `src/app/(organizer)/organizer/events/[eventId]/page.tsx` | Owner `ORGANIZER` | `GET /organizer/events/:eventId` |
| `/organizer/events/[eventId]/edit` | `src/app/(organizer)/organizer/events/[eventId]/edit/page.tsx` | Owner `ORGANIZER` | `PATCH /events/:eventId` |
| `/organizer/events/[eventId]/tickets` | `src/app/(organizer)/organizer/events/[eventId]/tickets/page.tsx` | Owner `ORGANIZER` | `/organizer/events/:eventId/ticket-types` and ticket-type mutations |
| `/organizer/events/[eventId]/bookings` | `src/app/(organizer)/organizer/events/[eventId]/bookings/page.tsx` | Owner `ORGANIZER` | **Backend blocker:** organizer event-booking list endpoint is not present in `main` |
| `/organizer/events/[eventId]/check-in` | `src/app/(organizer)/organizer/events/[eventId]/check-in/page.tsx` | Owner `ORGANIZER` | `GET /events/:eventId/tickets`, `POST /events/:eventId/check-in` |

Event transitions use only the dedicated server endpoints:

- Publish: `POST /events/:eventId/publish`
- Cancel: `POST /events/:eventId/cancel` — currently Organizer-only in route middleware.
- Delete: `DELETE /events/:eventId`

## Admin routes — `ADMIN`

| URL | Next.js file | Access | Backend dependency |
|---|---|---|---|
| `/admin/dashboard` | `src/app/(admin)/admin/dashboard/page.tsx` | `ADMIN` | `GET /dashboard/me` |
| `/admin/users` | `src/app/(admin)/admin/users/page.tsx` | `ADMIN` | `GET /admin/users` |
| `/admin/events` | `src/app/(admin)/admin/events/page.tsx` | `ADMIN` | **Backend blocker:** documented endpoint `GET /admin/events` is not registered in `main` |
| `/admin/bookings` | `src/app/(admin)/admin/bookings/page.tsx` | `ADMIN` | **Backend blocker:** documented endpoint `GET /admin/bookings` is not registered in `main` |
| `/admin/payments` | `src/app/(admin)/admin/payments/page.tsx` | `ADMIN` | `GET /admin/payments` |
| `/admin/bookings/[bookingId]/payment-review` | `src/app/(admin)/admin/bookings/[bookingId]/payment-review/page.tsx` | `ADMIN` | `GET /admin/bookings/:bookingId/payment-review`, `POST /admin/bookings/:bookingId/refund` |

User actions:

- Change role: `PATCH /admin/users/:userId/role`
- Block/unblock: `PATCH /admin/users/:userId/status`
- A client-side role change or hidden button is never treated as authorization.

## Checkout and utility routes

| URL | Next.js file | Access | Purpose |
|---|---|---|---|
| `/checkout/success` | `src/app/checkout/success/page.tsx` | Session + booking owner | Poll the authenticated booking API; never trust the redirect as payment proof |
| `/checkout/cancel` | `src/app/checkout/cancel/page.tsx` | Public shell; booking details only after auth | Explain that checkout was cancelled/closed; query the backend for current state |
| `/dashboard` | `src/app/dashboard/page.tsx` | Authenticated | Resolve the authoritative role and redirect to the role landing route |
| No public URL (framework boundary) | `src/app/not-found.tsx` | Any | Rendered automatically when a route is not found; it is not a `/not-found` route |

## Role landing map

| Server role | Landing URL |
|---|---|
| `ATTENDEE` | `/attendee/dashboard` |
| `ORGANIZER` | `/organizer/dashboard` |
| `ADMIN` | `/admin/dashboard` |

Do not persist a second role value in a local frontend enum or infer the user's role from a URL. Use the user returned by `GET /auth/me`.
