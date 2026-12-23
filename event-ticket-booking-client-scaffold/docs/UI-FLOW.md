# UI Flow and Design Foundation

## Product roles

- **Attendee:** discover events, create an account, book tickets, review bookings/payments, and present issued tickets.
- **Organizer:** create and manage owned events and ticket types, review event ticket records, and check in valid tickets.
- **Admin:** monitor platform information, manage users, inspect payments, and request eligible refunds.

A role-specific menu is only a presentation choice. The backend verifies every protected operation and resource ownership.

## Primary user journeys

### Visitor → event discovery → checkout

1. Visitor opens `/` or `/events` without signing in.
2. Event discovery controls serialize search/filter/sort/page state to URL query parameters.
3. The list calls `GET /events`; the detail route calls `GET /events/:eventId`.
4. Public ticket types load from `GET /events/:eventId/ticket-types`.
5. An attendee chooses ticket type and quantity. Client-side displayed values are informational only.
6. Client sends `POST /bookings/checkout` with an `Idempotency-Key` and only `{ items: [{ ticketTypeId, quantity }] }`.
7. On a successful response, browser navigates to the server-returned HTTPS `checkoutUrl`.
8. Stripe redirects to the configured success/cancel URL. Neither URL proves payment.
9. Success page fetches the authenticated booking by `bookingId`, polls only for a bounded period, and stops at a terminal state or timeout.
10. Tickets appear only when the backend reports `BookingStatus=CONFIRMED` and a related `PaymentStatus=SUCCEEDED`.

### Registration and email/password login

1. Register collects name, email and password only. It never exposes a role picker.
2. `POST /auth/register` returns a public user but does not create a session.
3. After successful registration, navigate to `/login` with a success notice.
4. Login calls `POST /auth/login` with credentials enabled.
5. The backend returns an access token and sets the refresh token as an HttpOnly cookie.
6. Store the access token only in the in-memory Zustand auth store when Phase 4 is implemented.
7. Fetch `GET /auth/me` and use its role/status as the authoritative identity.
8. Route to `/attendee/dashboard`, `/organizer/dashboard`, or `/admin/dashboard` based on the server role.

### Google login

1. Google Identity UI returns an ID token credential.
2. Client sends the credential as `{ idToken }` to `POST /auth/google`.
3. The backend validates the ID token and creates the same type of server session as email/password login.
4. Client calls `/auth/me`; it must not infer role, email verification, or token validity locally.

### Session restore and logout

**Reload:** memory token is gone → call `POST /auth/refresh` with `withCredentials: true` → on success store the new access token in memory → call `GET /auth/me` → continue to the correct route. A temporary offline/network error must not clear an otherwise recoverable session.

**Logout:** call `POST /auth/logout` with cookie credentials and same-origin request → after confirmed server response, clear in-memory auth state and private TanStack Query cache → navigate to `/login`. On a definitive expired/invalid session, clear local auth state. Do not attempt to read or manually remove the HttpOnly cookie.

### Organizer event management

1. Organizer dashboard loads role-scoped data from `/dashboard/me`.
2. Event table loads only owned events from `GET /organizer/events`.
3. Create/update/delete/publish/cancel operations use their dedicated endpoints.
4. Ticket management loads owned event ticket types and performs CRUD through ticket-type endpoints.
5. Event ownership, sales window, price, currency and inventory constraints are checked again by the server.
6. Organizer event-booking list is not implemented in current backend `main`; do not fabricate it. Organizer event ticket list/check-in can use the ticket endpoints already present.

### Admin management

1. Admin dashboard loads from `/dashboard/me`.
2. Users table uses server pagination and filters from `GET /admin/users`.
3. Role changes and block/unblock actions use the two `PATCH` endpoints and require a confirmation dialog.
4. Payments use `GET /admin/payments`; payment review details and refund request use the corresponding admin booking routes.
5. Admin event and platform booking list screens remain blocked until backend implements `/admin/events` and `/admin/bookings`.

## Booking/payment state presentation

| Backend state | User-facing meaning | Client action |
|---|---|---|
| Booking `PENDING_PAYMENT` | Payment is processing | Show pending state; bounded polling |
| Booking `CONFIRMED` + Payment `SUCCEEDED` | Booking paid and confirmed | Show issued tickets |
| Booking `EXPIRED` / `CANCELLED` | Booking did not complete | Show non-success state; no ticket |
| Booking `PAYMENT_REVIEW` + Payment `SUCCEEDED` | Payment received; support review required | Show review state; do not show ticket |
| Booking/Payment `REFUND_PENDING` | Refund processing | Show pending refund state |
| Booking/Payment `REFUNDED` | Refund confirmed by backend | Show refund confirmation |
| Payment `FAILED` | Payment attempt failed | Do not treat as a BookingStatus |

## Visual design direction

The app uses a custom CSS-variable theme on top of Tailwind CSS. Do not adopt a prebuilt component theme or add a second styling framework.

### Color tokens

| Token | Light | Dark | Usage |
|---|---|---|---|
| `background` | `#F6F7FB` | `#111322` | App canvas |
| `foreground` | `#171A2B` | `#F4F5FB` | Primary text |
| `surface` | `#FFFFFF` | `#1A1D30` | Cards, dialogs, panels |
| `surface-muted` | `#EEF0F7` | `#242840` | Secondary surfaces |
| `muted` | `#68718A` | `#A2A9C1` | Secondary text |
| `border` | `#E4E7F0` | `#303550` | Dividers and outlines |
| `brand` | `#5954D6` | `#9691FF` | Primary action and selected state |
| `accent` | `#ED766C` | `#FF9288` | Small emphasis and highlights |

### Typography, shape and layout

- Font stack: system sans-serif fallback; a licensed local font can be added later without network dependency at build time.
- Main content max width: `1280px`; horizontal padding scales with viewport.
- Card radius: `16–24px`; controls radius: `10–12px`.
- Shadows are subtle and reserved for floating surfaces; borders define ordinary card edges.
- Use consistent spacing multiples of 4px.
- Avoid high-density dashboards on mobile; tables become horizontally scrollable or responsive card rows.

### Responsive breakpoints

| Breakpoint | Width | Expected behavior |
|---|---:|---|
| Base | `<640px` | Single-column layout, compact header, drawer navigation, stacked forms |
| `sm` | `640px` | Wider form/card spacing |
| `md` | `768px` | Two-column content where useful; tablet navigation |
| `lg` | `1024px` | Full dashboard sidebar and multi-column dashboard layouts |
| `xl` | `1280px` | Max-width content layout |
| `2xl` | `1536px` | Keep content centered; do not stretch tables/cards indefinitely |

## Shared component inventory

Phase 3 will build reusable primitives before feature pages:

- UI: `Button`, `Input`, `Select`, `Textarea`, `Badge`, `Dialog/Modal`, `Dropdown`, `Table`.
- Feedback: `PageLoader`, `InitPageLoader`, `Skeleton`, `EmptyState`, `ErrorState`, retry action, Toast provider.
- Layout: `PublicHeader`, `PublicFooter`, `DashboardShell`, `DashboardSidebar`, `DashboardHeader`, Breadcrumbs.
- Forms: React Hook Form wrappers for text/select/date/textarea; server field-error mapping.
- Navigation: role menu configuration, active route state, responsive drawer.

## Accessibility and state rules

- Every input has a visible label and descriptive validation message.
- Icon-only buttons have an accessible name; dialogs manage focus and close behavior.
- Buttons show disabled/pending state while mutations are in flight.
- Every primary data view has loading, empty, error and retry states.
- Preserve keyboard focus visibility and semantic heading order.
- No fake payment success, fake dashboard statistics, hard-coded ticket availability, or fake API response is allowed.
