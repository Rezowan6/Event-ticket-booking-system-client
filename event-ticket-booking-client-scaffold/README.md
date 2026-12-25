# Event Ticket Booking System — Client

A responsive, role-based event ticket booking application built with **Next.js App Router**, **React**, and **TypeScript**. Visitors can discover public events; Attendees can reserve tickets and follow payment status; Organizers can manage their own events and ticket types; Administrators can manage users and review platform activity.

The client is the presentation and interaction layer. The Express backend remains the source of truth for authentication, authorization, event ownership, ticket inventory, booking totals, payment state, and ticket issuance.

## Project Links

| Resource | Link |
| --- | --- |
| **Live client** | [https://event-ticket-booking-system-client.vercel.app](https://event-ticket-booking-system-client.vercel.app) |
| **Live backend API** | [https://event-ticket-booking-system-server.onrender.com/api/v1](https://event-ticket-booking-system-server.onrender.com/api/v1) |
| Backend health endpoint | [https://event-ticket-booking-system-server.onrender.com/health](https://event-ticket-booking-system-server.onrender.com/health) |
| Client repository | [Event Ticket Booking System — Client](https://github.com/Rezowan6/Event-ticket-booking-system-client) |
| Client application source | [event-ticket-booking-client-scaffold](https://github.com/Rezowan6/Event-ticket-booking-system-client/tree/main/event-ticket-booking-client-scaffold) |
| Backend repository | [Event Ticket Booking System — Server](https://github.com/Rezowan6/Event-ticket-booking-system-server) |
| Backend README / API setup | [Server README](https://github.com/Rezowan6/Event-ticket-booking-system-server/blob/main/README.md) |
| Shared API contract | [Server API Contract](https://github.com/Rezowan6/Event-ticket-booking-system-server/blob/main/doc/API-CONTRACT.md) |
| Client implementation plan | [Client Phase Plan (বাংলা)](docs/EVENT-TICKET-BOOKING-CLIENT-IMPLEMENTATION-PHASE-PLAN-BN.md) |

**Backend live URL:** The project owner has provided the Render backend at [https://event-ticket-booking-system-server.onrender.com](https://event-ticket-booking-system-server.onrender.com). The client API base URL is [https://event-ticket-booking-system-server.onrender.com/api/v1](https://event-ticket-booking-system-server.onrender.com/api/v1), and the health endpoint is [https://event-ticket-booking-system-server.onrender.com/health](https://event-ticket-booking-system-server.onrender.com/health). The URL is documented here; runtime health and end-to-end browser/API behavior should still be checked from the deployed application.

## Problem and Project Overview

Event organizers need a reliable way to publish events, configure ticket tiers, monitor bookings, and check attendees in at the venue. Attendees need to find events, select ticket quantities, pay securely, and access their issued tickets. Platform administrators need tools to manage user accounts and inspect events, bookings, payments, and platform-level statistics.

This application provides the user-facing workflows for those needs:

- Public visitors can explore published events and view event details.
- Attendees can register or sign in, reserve tickets, continue to Stripe Checkout, and review their bookings, payments, and issued tickets.
- Organizers can create and manage their own events and ticket types, view event-related activity, and check tickets in.
- Administrators can manage users, inspect platform data, review payments, and initiate eligible payment-review refunds.

The frontend does not calculate authoritative prices, reserve inventory, confirm payments, or issue tickets. Those operations are performed and verified by the backend.

## Roles and Role-based Features

The client uses the exact server role values: \`ATTENDEE\`, \`ORGANIZER\`, and \`ADMIN\`.

| Role | Landing page | Main features |
| --- | --- | --- |
| **ATTENDEE** | \`/attendee/dashboard\` | Explore events, view event details, book tickets, view own bookings, payment history and issued tickets, manage profile. |
| **ORGANIZER** | \`/organizer/dashboard\` | Create and manage own events, manage ticket types, view event bookings and issued tickets, access event check-in. |
| **ADMIN** | \`/admin/dashboard\` | View platform dashboard, list users, change user roles, block/unblock accounts, view events, bookings and payments, review eligible payments and request full refunds. |

Protected route guards improve navigation and user experience; they do not replace server-side authorization. Public registration does not include a role selector. The server assigns the \`ATTENDEE\` role to new public registrations.

## Main Features

### Public event discovery
- Responsive landing page and event discovery navigation.
- Published event listing and event details.
- Search, city/category/date/availability filters, sorting, and server-side pagination.
- Ticket tier, price, currency, and available quantity display from backend data.
- Loading, empty, error, and retry experiences for primary data views.

### Authentication and session handling
- Email/password registration and login.
- Google Identity Services login.
- Role-aware dashboard redirects and protected routes.
- Session restoration after page reload through the backend refresh endpoint.
- Axios request/response interceptors with a shared refresh pipeline and a single retry for eligible expired-token requests.
- Account/profile screens and logout handling.

### Organizer workflows
- Organizer-owned event list and event details.
- Create, edit, publish, and cancel event workflows.
- Create, edit, and deactivate ticket types.
- Event booking and ticket views.
- Manual ticket check-in interface for the organizer's own event.

### Attendee booking and payment
- Event ticket quantity selection.
- Checkout request with an \`Idempotency-Key\` to protect safe client retries.
- Redirect to the backend-provided Stripe-hosted Checkout URL.
- Checkout success/cancel pages and backend-verified return status.
- Booking history and booking detail status.
- Payment history and issued ticket history.
- QR payload display only when the backend returns an eligible active, paid, confirmed ticket.

### Administrator tools
- Platform dashboard.
- User listing and role/status management.
- Platform event and booking listing.
- Payment overview and filters.
- Payment-review details and eligible full-refund request flow.

### Shared UI and experience
- Next.js App Router layouts and route-level loading/error/not-found boundaries.
- Reusable form controls, buttons, tables, modals, badges, quantity controls, and feedback messages.
- Responsive layouts for desktop and mobile.
- Light/dark/system theme support.
- Form validation and accessible labels/keyboard navigation.

## Technology Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 App Router |
| UI | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| API state | TanStack Query |
| HTTP client | Axios |
| Minimal client/auth state | Zustand |
| Form handling | React Hook Form |
| Validation | Zod |
| Google login | \`@react-oauth/google\` |
| Notifications | Sonner |
| Charts | Recharts |
| QR display | \`qrcode.react\` |
| Theme | \`next-themes\` |
| Unit/component testing | Vitest, Testing Library, jsdom |
| Browser testing | Playwright |
| Code quality | ESLint, Prettier |

The exact package versions are maintained in \`package.json\` and \`package-lock.json\`. npm is the package manager used by this scaffold.

## Architecture

The application follows a feature-based modular client architecture:

\`\`\`text
Next.js App Router
        |
        v
Route Page / Layout
        |
        v
Feature Module
   |       |
   v       v
Components  Hooks
               |
               v
          Module API
               |
               v
       Shared Axios Client
               |
               v
        Express REST API
\`\`\`

Main source structure:

\`\`\`text
event-ticket-booking-client-scaffold/
├── docs/
│   └── EVENT-TICKET-BOOKING-CLIENT-IMPLEMENTATION-PHASE-PLAN-BN.md
├── e2e/
├── public/
├── src/
│   ├── app/                  # App Router pages, layouts and route boundaries
│   ├── modules/
│   │   ├── auth/
│   │   ├── events/
│   │   ├── booking/
│   │   ├── ticket/
│   │   ├── admin/
│   │   └── profile/
│   ├── services/
│   │   ├── api/              # Shared Axios client and server API helper
│   │   └── query/            # QueryClient and query-cache helpers
│   └── shared/
│       ├── components/
│       ├── config/
│       ├── constants/
│       ├── forms/
│       ├── types/
│       └── utils/
├── tests/
│   └── unit/
├── .env.example
├── package.json
├── package-lock.json
├── playwright.config.ts
├── vitest.config.ts
└── README.md
\`\`\`

### Layer responsibilities

- **App Router:** Routes, layouts, metadata, loading/error boundaries, and page composition.
- **Feature components:** Feature-specific forms, tables, details, and interaction UI.
- **Feature hooks:** TanStack Query read/mutation hooks and invalidation.
- **Feature API modules:** Typed requests for a specific feature.
- **Shared services:** Axios configuration, session refresh, QueryClient, and API error normalization.
- **Zustand:** Small client-side authentication state; it is not used as a second cache for server data.
- **TanStack Query:** Server state, caching, loading/error state, and mutation invalidation.

## Important Routes

| Area | Routes |
| --- | --- |
| Public | \`/\`, \`/events\`, \`/events/[eventId]\` |
| Authentication | \`/login\`, \`/register\` |
| Shared | \`/dashboard\`, \`/profile\`, \`/forbidden\` |
| Attendee | \`/attendee/dashboard\`, \`/attendee/bookings\`, \`/attendee/payments\`, \`/attendee/tickets\` |
| Organizer | \`/organizer/dashboard\`, \`/organizer/events\`, \`/organizer/events/new\`, \`/organizer/events/[eventId]\`, \`/organizer/events/[eventId]/edit\`, \`/organizer/events/[eventId]/check-in\` |
| Admin | \`/admin/dashboard\`, \`/admin/users\`, \`/admin/events\`, \`/admin/bookings\`, \`/admin/payments\` |
| Stripe return | \`/checkout/success\`, \`/checkout/cancel\` |

The API endpoint constants and client-side contract types are maintained under \`src/shared/constants\` and \`src/shared/types\`. The backend's [API contract](https://github.com/Rezowan6/Event-ticket-booking-system-server/blob/main/doc/API-CONTRACT.md) is authoritative for endpoint behavior and response semantics.

## Prerequisites

- Node.js **20.9 or later** (Node.js 22 is recommended).
- npm.
- The companion Express backend and a PostgreSQL database for authenticated, booking, and payment workflows.
- Google OAuth Web Client ID for Google login testing.
- Stripe Test Mode configuration on the backend for checkout testing.

## Local Setup

### 1. Clone the repository and enter the application directory

\`\`\`bash
git clone https://github.com/Rezowan6/Event-ticket-booking-system-client.git
cd Event-ticket-booking-system-client/event-ticket-booking-client-scaffold
\`\`\`

### 2. Install dependencies

\`\`\`bash
npm ci
\`\`\`

### 3. Configure local environment variables

Create \`.env.local\` from the example:

**macOS / Linux**

\`\`\`bash
cp .env.example .env.local
\`\`\`

**Windows PowerShell**

\`\`\`powershell
Copy-Item .env.example .env.local
\`\`\`

Configure these values in \`.env.local\`:

\`\`\`env
# Local Express API base URL — include the /api/v1 prefix
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1

# Local Next.js application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Google OAuth Web Client ID; use the same client ID configured on the server
NEXT_PUBLIC_GOOGLE_CLIENT_ID=

# Optional public support contact
NEXT_PUBLIC_SUPPORT_EMAIL=
\`\`\`

Environment variable purposes:

| Variable | Required | Purpose |
| --- | --- | --- |
| \`NEXT_PUBLIC_API_BASE_URL\` | Yes | Absolute backend API URL, including \`/api/v1\`. |
| \`NEXT_PUBLIC_APP_URL\` | Recommended | Client application origin used by public configuration. |
| \`NEXT_PUBLIC_GOOGLE_CLIENT_ID\` | Only for Google login | Google OAuth Web Client ID; must match the server's configured audience. |
| \`NEXT_PUBLIC_SUPPORT_EMAIL\` | Optional | Public support contact shown by the client where applicable. |

Only public configuration belongs in \`NEXT_PUBLIC_*\` variables. Never place database URLs, JWT secrets, Stripe secret keys, webhook secrets, or private OAuth credentials in the client environment.

The Zod-based public environment configuration is defined in \`src/shared/config/env.ts\`. The project \`.gitignore\` excludes environment files; do not commit \`.env.local\`.

### 4. Start the backend

Follow the [Server README](https://github.com/Rezowan6/Event-ticket-booking-system-server/blob/main/README.md) to configure PostgreSQL, backend environment variables, migrations, and the local seed.

By default, the client example expects the API at:

\`\`\`text
http://localhost:5000/api/v1
\`\`\`

The backend must allow the exact client origin \`http://localhost:3000\` through its \`FRONTEND_URL\` and CORS configuration.

### 5. Start the client

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000).

## Authentication, Token Storage, CORS and Cookies

The client follows the companion server's token contract.

### Token storage

- **Access token:** Held in memory only through the auth store/access-token helper. It is not written to \`localStorage\` or \`sessionStorage\`. Reloading the browser clears the in-memory access token; the app then attempts session restoration.
- **Refresh token:** Issued and managed by the Express server in an HttpOnly cookie. Client-side JavaScript cannot read its value.
- **Refresh request:** Axios uses \`withCredentials: true\` so the browser can send the refresh cookie to the API.
- **Session restore:** The AuthProvider calls the refresh endpoint, then requests the current user from the server. The server response is authoritative for the user's role/status.
- **Expired access token:** The Axios response interceptor shares a refresh request and retries an eligible failed request once. It does not blindly retry authentication endpoints.
- **Logout:** The server revokes the refresh session; the client clears the in-memory access token, user state, and private query cache.

### Why not localStorage?

Persistent JavaScript-readable token storage makes tokens easier to extract during an XSS incident. Keeping the access token in memory limits persistence, while an HttpOnly cookie prevents application JavaScript from directly reading the refresh token. This reduces exposure; it does not eliminate XSS or CSRF risks.

### CORS and cross-site cookie requirements

- Configure the backend \`FRONTEND_URL\` to the exact deployed client origin, for example \`https://event-ticket-booking-system-client.vercel.app\`.
- Backend CORS must allow that exact origin and credentials.
- For cross-site frontend/backend deployments, the refresh cookie requires HTTPS with \`Secure\` and \`SameSite=None\`, consistent with the backend's production configuration.
- The backend also performs Origin/Referer validation for cookie-authenticated refresh/logout flows.
- Browser privacy settings may restrict third-party cookies. Verify refresh/session restoration in the target browsers; same-site custom subdomains are preferable when available.
- Do not work around cookie failures by persisting refresh tokens in browser storage.

## Stripe Checkout Flow

Stripe Checkout is hosted by Stripe. The client does not collect card details or contain a Stripe secret key.

1. The Attendee selects ticket types and quantities.
2. The client sends the booking request with an \`Idempotency-Key\`; it does not send an authoritative price or payment status.
3. The backend validates the booking, reserves inventory, calculates the amount, creates the pending booking/payment, and returns a Checkout URL.
4. The browser navigates to the backend-provided Stripe Checkout URL.
5. Stripe sends the payment event to the backend webhook.
6. The backend verifies the webhook signature and reconciles the event against the persisted booking/payment.
7. The client displays the backend-verified booking/payment state and available tickets.

**The browser success URL is not proof of payment.** A redirect, query parameter, or client-side state change must never mark a booking as paid. Only the backend's verified payment flow can confirm the booking and issue tickets.

Assessment checkout uses **Stripe Test Mode**. Live-money payment activation is outside the current assessment scope.

## Local Demo Accounts

The companion server seed creates the following development accounts. Clone and configure the server, then run its \`npm run seed\` command against a local development database.

| Role | Email | Password |
| --- | --- | --- |
| ADMIN | \`admin@example.com\` | \`Password123!\` |
| ORGANIZER | \`organizer@example.com\` | \`Password123!\` |
| ATTENDEE | \`attendee@example.com\` | \`Password123!\` |

The seed also creates sample published and draft events with ticket types.

**Important credential notice:**
- These are public, temporary local-development credentials from the server seed—not production credentials.
- The seed script resets these seeded users to the listed password when it is run again.
- Do not use these credentials with real customer data or expose them as the login for a public production environment.
- These credentials are documented from the server seed; live deployment availability has not been verified because the server repository does not currently publish a verified production API URL. Create separate temporary accounts for a public assessment demo if required.

## UI / Architecture Design Decision

**TanStack Query for server state; Zustand for minimal client authentication state.**

Event listings, dashboards, bookings, payments, users, and ticket data come from the backend and therefore belong in TanStack Query. Query keys and invalidation keep these API-backed views synchronized after mutations. Zustand stores only the small authentication/session state needed by the client, including the in-memory access token and current public user.

This avoids maintaining duplicate copies of server data in a global client store and keeps backend data as the source of truth. It also makes loading, error, retry, and stale-data behavior consistent across feature modules.

## Testing and Quality Checks

Run checks from \`event-ticket-booking-client-scaffold/\`:

\`\`\`bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
\`\`\`

The unit/component test suite is configured with Vitest and Testing Library. Current test areas include auth/session behavior, safe return paths, booking request/schema behavior, event and ticket-type validation, Admin API calls, ticket API behavior, and shared utilities.

### Browser tests

Playwright is configured for desktop Chromium and a mobile-sized Chromium project. Install the browser once:

\`\`\`bash
npx playwright install chromium
\`\`\`

Build the production app before running the current Playwright configuration, which starts the production Next.js server:

\`\`\`bash
npm run build
npm run test:e2e
\`\`\`

The current end-to-end spec covers public home navigation, labelled login/register controls, keyboard navigation, private-route redirect when refresh is unavailable, and mobile horizontal-overflow checks. It does not claim to replace a live backend + Stripe end-to-end assessment run.

These commands are verification instructions. Do not interpret their presence in this README as evidence that they have passed on every machine or against the current production deployment.

## Deployment on Vercel

The Next.js application is inside the \`event-ticket-booking-client-scaffold\` directory. When importing the repository into Vercel, set the Vercel **Root Directory** to:

\`\`\`text
event-ticket-booking-client-scaffold
\`\`\`

Recommended project configuration:

| Setting | Value |
| --- | --- |
| Framework Preset | Next.js |
| Root Directory | \`event-ticket-booking-client-scaffold\` |
| Install Command | \`npm ci\` |
| Build Command | \`npm run build\` |
| Output Directory | Next.js default |

Configure the following Production environment variables in Vercel:

\`\`\`env
NEXT_PUBLIC_API_BASE_URL=https://event-ticket-booking-system-server.onrender.com/api/v1
NEXT_PUBLIC_APP_URL=https://event-ticket-booking-system-client.vercel.app
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<your-google-web-client-id>
NEXT_PUBLIC_SUPPORT_EMAIL=
\`\`\`

Replace the backend placeholder with the actual deployed API URL. Do not commit the values to Git. After changing public environment variables, trigger a new Vercel deployment because \`NEXT_PUBLIC_*\` values are included during the build.

Also configure the backend:
- Set \`FRONTEND_URL\` to the exact Vercel origin.
- Configure production CORS and cookie settings for the deployed domains.
- Configure the same Google OAuth client ID/audience on the server.
- Configure Stripe Test Mode keys and the webhook endpoint on the backend only.
- Verify refresh-cookie behavior, authenticated API requests, booking return status, and webhook delivery against the deployed services.

The live frontend and the Render backend API URL are listed in the Project Links section. Set the same `NEXT_PUBLIC_API_BASE_URL=https://event-ticket-booking-system-server.onrender.com/api/v1` value in the Vercel Production environment and redeploy if that setting has not already been applied. The repository README documents the provided backend URL but does not independently assert runtime uptime.

## Known Limitations and Scope

- Stripe integration is for Test Mode and assessment purposes; live-money processing is not claimed as active.
- Partial refunds are outside the current backend contract; the supported Admin refund flow is a full refund for eligible payment-review bookings.
- A ticket QR payload is returned by the backend for eligible tickets; QR image rendering is handled in the client. The client must not expose raw ticket bearer codes in logs or analytics.
- The client does not independently guarantee inventory availability, prevent overselling, authorize roles, or confirm payments; the server enforces those rules.
- Browser third-party-cookie restrictions can affect cross-site refresh cookies. Deployment domains and browser behavior must be verified.
- Live end-to-end login, booking, and Stripe webhook verification require the backend production URL and its environment/provider configuration.
- Camera-based QR scanning and other bonus interactions are not required for the current core client workflow.

## Related Documentation

- [Server repository README](https://github.com/Rezowan6/Event-ticket-booking-system-server/blob/main/README.md)
- [Server API contract](https://github.com/Rezowan6/Event-ticket-booking-system-server/blob/main/doc/API-CONTRACT.md)
- [Server implementation phase plan (বাংলা)](https://github.com/Rezowan6/Event-ticket-booking-system-server/blob/main/doc/EVENT-TICKET-BOOKING-SERVER-IMPLEMENTATION-PHASE-PLAN-BN.md)
- [Client implementation phase plan (বাংলা)](docs/EVENT-TICKET-BOOKING-CLIENT-IMPLEMENTATION-PHASE-PLAN-BN.md)
- [Next.js documentation](https://nextjs.org/docs)
- [TanStack Query documentation](https://tanstack.com/query/latest/docs/framework/react/overview)
- [Playwright documentation](https://playwright.dev/docs/intro)

## License

This is an assessment project. The client package is private (\`"private": true\`) and no separate open-source license is declared.
