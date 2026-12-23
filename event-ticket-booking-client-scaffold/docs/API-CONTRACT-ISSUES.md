# API Contract Review — Open Issues

> Review date: 2026-12-23  
> Repositories checked: `Rezowan6/Event-ticket-booking-system-server` and `Rezowan6/Event-ticket-booking-system-client`, branch `main`.

The two `doc/API-CONTRACT.md` files were identical at review time. The issues below are differences between the shared contract/implementation plan and the actual server route registration or controller behavior. No client endpoint has been invented to hide these gaps.

## P0 — Must resolve before the dependent client screens can be marked complete

### API-001 — Admin event listing is documented but absent from server routes

- Contract says: `GET /admin/events` (Admin, paginated).
- Current server `src/routes/index.ts` mounts no admin event router.
- Current server tree has no admin event controller/service/routes.
- Client impact: `/admin/events` cannot be integrated; do not call the route until backend implementation and tests exist.

### API-002 — Admin booking listing is documented but absent from server routes

- Contract says: `GET /admin/bookings` (Admin, paginated).
- Current server `src/routes/index.ts` mounts no admin booking router.
- Current server tree has no admin booking listing controller/service/routes.
- Client impact: `/admin/bookings` cannot be integrated. Do not attempt to fetch all users' bookings through `/bookings/me`.

### API-003 — Organizer event booking list is required by the client plan but absent from the shared contract and server routes

- Client plan includes organizer event booking/sales management.
- Current server registers `GET /events/:eventId/tickets` for event ticket records, but this is not a booking list and does not replace booking/payment history.
- Client impact: `/organizer/events/:eventId/bookings` must wait for an agreed endpoint, response DTO, filter/pagination contract and ownership policy.

## P1 — Contract clarification/documentation required

### API-004 — Profile endpoints exist in code but are missing from the shared API contract

Current server routes register:

- `GET /users/me`
- `PATCH /users/me`

The client API contract does not fully define these routes or their request/response DTO. Before client profile editing is implemented, document both endpoints in the canonical server contract and mirror it in the client repository.

### API-005 — Ticket-type visibility wording does not precisely match route implementation

The contract describes `GET /events/:eventId/ticket-types` as public for published events and otherwise owner/Admin. The actual routes are:

- `GET /events/:eventId/ticket-types`: public handler; service returns not found unless the event is published.
- `GET /organizer/events/:eventId/ticket-types`: authenticated Organizer; service checks event ownership.

There is no separate Admin endpoint for reading ticket types on unpublished events. Clarify the contract, or add the desired Admin behavior explicitly on the server.

### API-006 — Event cancel access differs from contract wording

- Contract describes cancel as an owner Organizer/Admin policy.
- Current route applies `authorize(UserRole.ORGANIZER)` only.
- Client must show the cancel action only for Organizer users until backend policy and contract are aligned. Admin cancellation must not be assumed.

### API-007 — Checkout Session identifier must not be added to client DTO

- Older client plan text mentioned an optional `checkoutSessionId`.
- Current shared API contract explicitly says raw Stripe Session IDs and PaymentIntent IDs are not returned in API JSON.
- Current booking controller returns `bookingId`, `checkoutUrl`, booking/payment snapshots and no Stripe Session ID.
- Client must redirect using the returned HTTPS `checkoutUrl` and use `bookingId` for authenticated status lookup. `session_id` in the browser return URL is reference data only.

### API-008 — CSRF/origin behavior should be described precisely

Current server `csrfProtection` checks the request `Origin` or, as fallback, `Referer` against the configured `FRONTEND_URL`. It does not validate an `X-CSRF-Token` value, although CORS allows that header. The protected current routes include Google login, refresh and logout. Client requests must use the expected frontend origin and `withCredentials` where the refresh cookie is needed.

## Resolved contract items verified during this review

- `Event.category` is a required lowercase slug on create and uses the same allowlist in the server plan/validation contract.
- `PAYMENT_REVIEW` is a `BookingStatus`, not a `PaymentStatus`.
- Google login request field is `{ idToken }`.
- Checkout body contains ticket type IDs and quantities only; the server calculates price and inventory.
- Payment success and ticket issuance are webhook-driven; browser redirects are not proof of payment.
- Refresh token is HttpOnly; access token must remain memory-only on the client.

## Exit criteria

Before Phase 6/8/9/13/14 depends on the blocked screens, resolve API-001 through API-006 (as applicable), update the server API contract and client mirror together, add server integration tests, and re-check the actual route registration. API-007 and API-008 are client implementation constraints and must remain enforced from the first auth/checkout implementation.
