# Phase 15 — Profile, Notifications & UX Polish (Client)

## Delivered

- Added authenticated /profile for ATTENDEE, ORGANIZER and ADMIN.
- Profile reads use the confirmed GET /users/me endpoint.
- Name updates use the confirmed PATCH /users/me endpoint and server validation limits (2–120 characters).
- Email, role and account status are read-only; users cannot change role/status here.
- Successful updates refresh the profile query and in-memory authenticated user so the application shell stays in sync.
- Added loading, retryable error, validation, pending-submit and discard states.
- Responsive layout, associated labels and announced validation errors.

## Notification contract boundary

The current server queues and sends transactional email for booking confirmation and confirmed refunds. It does not expose an authenticated in-app notification list/read endpoint. This phase therefore does not add a fake inbox, unread count, polling loop or unsupported client API. Transactional email remains server-owned.

## Reused architecture

Existing Axios API client, API response envelope, API_ENDPOINTS.users.me, queryKeys.users.me(), Zustand auth store, TanStack Query, shared Input/Button/PageLoader/ErrorState, Sonner toast, AuthGuard and AuthenticatedAppShell.

## Verification

Added profile schema unit tests. Local Next.js typecheck, lint, test and production build have not been executed in this environment. Run npm run typecheck, npm run lint, npm run test and npm run build from the client scaffold directory before merge.
