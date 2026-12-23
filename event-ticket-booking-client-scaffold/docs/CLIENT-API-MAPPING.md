# Client ↔ Server API Mapping

> Base URL suffix: `/api/v1`  
> Canonical contract mirror: `doc/API-CONTRACT.md` (client and server copies were identical when checked).  
> Source checked: server branch `main`, current route registration and controllers.

## Shared response contract

Success:

```ts
interface ApiResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}
```

Error:

```ts
interface ApiErrorResponse {
  success: false;
  message: string;
  code?: string;
  requestId?: string;
  errors?: Array<{ field?: string; message: string }>;
}
```

Paginated responses place the current page's array directly in `data`; pagination is in `meta`. Do not add a second `{ items: [...] }` wrapper.

## Authentication and session

| Method | Endpoint | Request / response notes | Client use |
|---|---|---|---|
| `POST` | `/auth/register` | `{ name, email, password }` → public user; no session is created | Registration; then navigate to login |
| `POST` | `/auth/login` | `{ email, password }` → `{ accessToken }` + HttpOnly refresh cookie | Login |
| `POST` | `/auth/google` | `{ idToken }` → `{ accessToken }` + HttpOnly refresh cookie | Google Identity credential exchange |
| `POST` | `/auth/refresh` | Uses refresh cookie; returns `{ accessToken }` and rotates cookie | Restore session after reload / refresh expired access token |
| `POST` | `/auth/logout` | Uses refresh cookie; `{ loggedOut: true }`; clears cookie | Logout |
| `GET` | `/auth/me` | Bearer token → authoritative `PublicUser` | Resolve user, role and status |

`PublicUser` includes `id`, `name`, `email`, `role`, and `status`. The role is one of `ATTENDEE`, `ORGANIZER`, `ADMIN`; status is `ACTIVE` or `BLOCKED`.

Session rules verified from source:

1. Access JWT is returned in JSON and stays in client memory only. Do not persist it to `localStorage`, `sessionStorage`, IndexedDB, URL parameters, or cookies managed by JavaScript.
2. The refresh token is set as an `HttpOnly` cookie with path `/api/v1/auth`; JavaScript must never read it.
3. The server sets cookie options from `COOKIE_SECURE`, `COOKIE_SAME_SITE`, and `COOKIE_DOMAIN`.
4. Server CORS allows credentials and only the configured `FRONTEND_URL` origin. `FRONTEND_URL` must match the deployed client origin exactly.
5. Refresh, logout and Google login pass through the server origin/referer protection middleware. The current middleware validates `Origin` or `Referer`; it does not require an `X-CSRF-Token` value.
6. Axios requests that may use the refresh cookie must set `withCredentials: true`.
7. On reload: call `/auth/refresh`, then `/auth/me`. A temporary network failure must not be interpreted as a definitive logout.
8. Registration does not create a session; never assume the register response includes an access token.

## Public event discovery

| Method | Endpoint | Access | Query / behavior |
|---|---|---|---|
| `GET` | `/events` | Public | `search`, `city`, `category`, `from`, `to`, `sortBy`, `sortOrder`, `page`, `pageSize`; default page 1/pageSize 12/max 50 |
| `GET` | `/events/:eventId` | Public | Published event details |
| `GET` | `/events/:eventId/ticket-types` | Public | Ticket types for published events only |

`Event.category` is a required lowercase slug on create, optional on update. Allowed values verified against server plan/validation contract:

`concert`, `conference`, `sports`, `festival`, `theater`, `workshop`, `exhibition`, `meetup`, `other`.

## Organizer event and ticket-type management

| Method | Endpoint | Access | Request notes |
|---|---|---|---|
| `GET` | `/organizer/events` | Organizer | Own paginated events |
| `GET` | `/organizer/events/:eventId` | Owner Organizer | Own event details |
| `POST` | `/events` | Organizer | `title`, `category`, `description`, `venue`, `city`, `startsAt`, `endsAt`, `timezone`, optional `imageUrl`; server sets owner/status/slug |
| `PATCH` | `/events/:eventId` | Owner Organizer | Partial event fields; never send `organizerId`, `status`, or `slug` |
| `DELETE` | `/events/:eventId` | Owner Organizer | Server may reject or preserve historical records according to dependency rules |
| `POST` | `/events/:eventId/publish` | Owner Organizer | Dedicated publish transition |
| `POST` | `/events/:eventId/cancel` | Organizer in current route middleware | Dedicated cancel transition; current route does not authorize Admin |
| `GET` | `/organizer/events/:eventId/ticket-types` | Owner Organizer | Organizer ticket types, including non-public event management context |
| `POST` | `/events/:eventId/ticket-types` | Owner Organizer | `name`, optional `description`, integer `priceAmount` in minor units, 3-letter `currency`, `totalQuantity`, optional sales window |
| `PATCH` | `/ticket-types/:ticketTypeId` | Owner Organizer | Partial ticket type; `isActive` supported |
| `DELETE` | `/ticket-types/:ticketTypeId` | Owner Organizer | May deactivate instead of hard-delete when history exists |

Inventory fields (`availableQuantity`, `reservedQuantity`, `soldQuantity`) are server-managed. Never submit client-calculated availability, event capacity, price totals, or a currency total as authority. A ticket type's sales end must not be later than its event start; ticket types under one event use one currency.

## Booking, checkout and payment history

| Method | Endpoint | Access | Request / behavior |
|---|---|---|---|
| `POST` | `/bookings/checkout` | Active Attendee | `Idempotency-Key` header and body `{ items: [{ ticketTypeId, quantity }] }` |
| `GET` | `/bookings/me` | Authenticated buyer | Own paginated bookings |
| `GET` | `/bookings/:bookingId` | Booking owner | Own booking detail and current payment/booking statuses |
| `POST` | `/bookings/:bookingId/cancel` | Booking owner | Server attempts to expire open Checkout Session before releasing inventory |
| `GET` | `/payments/me` | Attendee | Own paginated payment attempts |

Checkout response fields include `bookingId`, `bookingCode`, `status`, `holdExpiresAt`, `checkoutUrl`, `totalAmount`, `currency`, `items`, and `payments`.

**Never send:** `price`, `unitPrice`, `totalAmount`, `currency`, `buyerId`, `organizerId`, `bookingStatus`, or `paymentStatus`. The server calculates the amount and reserves inventory. First creation is HTTP 201; safe idempotent replay is HTTP 200 and returns the stored checkout URL. Reusing the same idempotency key with a different payload is a conflict.

The API contract explicitly excludes raw Stripe Session IDs and PaymentIntent IDs from API JSON. The older client plan's phrase `optional checkoutSessionId` is superseded by the current shared API contract and controller implementation. The client uses only `bookingId` and the validated HTTPS `checkoutUrl`.

Redirect URLs documented by the server:

- Success: `/checkout/success?bookingId=<bookingId>&session_id={CHECKOUT_SESSION_ID}`
- Cancel: `/checkout/cancel?bookingId=<bookingId>`

`session_id` is reference data only. It is never payment proof. After return, call `GET /bookings/:bookingId` and poll within a bounded time. Only the verified Stripe webhook updates the final booking/payment state and issues tickets.

## Tickets and organizer check-in

| Method | Endpoint | Access | Client behavior |
|---|---|---|---|
| `GET` | `/tickets/me` | Attendee | Own paginated ticket history |
| `GET` | `/tickets/:ticketId` | Attendee owner | Own ticket detail; foreign IDs return 404 |
| `GET` | `/events/:eventId/tickets` | Event-owning Organizer or Admin | Paginated event ticket list; ticket bearer code is not returned |
| `POST` | `/events/:eventId/check-in` | Event-owning Organizer | Body `{ ticketCode }`; atomic one-time check-in |

`qrPayload` is returned only for an active ticket with a confirmed booking and successful payment. The client renders that server-issued payload as a QR. Never put personal/payment data in the QR, log the bearer code, or expose it in organizer lists.

## Dashboard and administration

| Method | Endpoint | Access | Status |
|---|---|---|---|
| `GET` | `/dashboard/me` | Authenticated; role-scoped response | Route and controller verified |
| `GET` | `/admin/users` | Admin | Route and controller verified |
| `PATCH` | `/admin/users/:userId/role` | Admin | Route and controller verified |
| `PATCH` | `/admin/users/:userId/status` | Admin | Route and controller verified |
| `GET` | `/admin/payments` | Admin | Route and controller verified |
| `GET` | `/admin/bookings/:bookingId/payment-review` | Admin | Route and controller verified |
| `POST` | `/admin/bookings/:bookingId/refund` | Admin | Route and controller verified; returns refund request state, not final refund confirmation |
| `GET` | `/admin/events` | Admin | **Documented but not registered in current `main` route tree** |
| `GET` | `/admin/bookings` | Admin | **Documented but not registered in current `main` route tree** |

## Source-verified endpoints not yet fully documented

The server code also registers:

- `GET /users/me`
- `PATCH /users/me`
- `GET /organizer/events/:eventId/ticket-types`

These are source-confirmed, but not fully described in the mirrored `doc/API-CONTRACT.md` at the time of review. Before profile UI or other consumers depend on the profile payload, update the canonical server contract and mirror it in the client repository.

## Status and conflict mapping

Shared enums (do not merge booking and payment enums):

- `BookingStatus`: `PENDING_PAYMENT`, `CONFIRMED`, `EXPIRED`, `CANCELLED`, `COMPLETED`, `REFUND_PENDING`, `REFUNDED`, `PAYMENT_REVIEW`
- `PaymentStatus`: `PENDING`, `SUCCEEDED`, `FAILED`, `EXPIRED`, `REFUND_PENDING`, `REFUNDED`
- `TicketStatus`: `ACTIVE`, `USED`, `CANCELLED`

Important rendering rules:

- `CONFIRMED` + `SUCCEEDED`: paid/confirmed; show server-issued tickets.
- `PENDING_PAYMENT`: processing; bounded polling is allowed.
- `EXPIRED` or `CANCELLED`: no successful-payment UI and no ticket.
- `PAYMENT_REVIEW` + `SUCCEEDED`: payment received but under review; no ticket and no fulfillment success.
- `REFUND_PENDING`: refund is processing.
- `REFUNDED`: show confirmed refund only after backend state changes through the verified webhook.

Treat HTTP 409 as a state/inventory/idempotency conflict and display the server message/code. Treat 401 as unauthenticated/blocked according to the server response; 403 as forbidden; 429 as rate-limited. Never convert a failed API response into a success state.

## Contract maintenance

The server's `doc/API-CONTRACT.md` and the client mirror were byte-identical when checked. Do not independently modify just one copy. Any contract change must be made in the canonical server doc, the client mirror, and both phase plans in the same change. Current source-vs-contract gaps are tracked in `docs/API-CONTRACT-ISSUES.md`.
