# Phase 14 — Admin Platform Management (Client)

## Implemented pages

- Admin dashboard: reads the existing role-aware `GET /dashboard/me` endpoint; displays real user/event/booking statistics, booking status distribution, recent audit actions, and currency-separated gross/refund/net totals.
- Users: search, role/status filters, sorting, pagination, role change and block/unblock confirmation. Self-mutations are disabled in the UI; server-side checks remain authoritative.
- Events: read-only platform list with search, status/category filters, sort and pagination.
- Bookings: search, status/currency filters, sort and pagination; displays safe buyer, event snapshots and payment attempts.
- Payments: status/currency/search/date/minor-unit amount filters and eligible Payment Review full-refund action. UI states clearly that refund completion is webhook-driven.

## Architecture and reuse

- Shared Axios API client and API response envelope are reused.
- Existing query-key registry is extended for Admin event and booking lists; user, payment and dashboard query keys are reused.
- Existing Table, Modal, Input, Select, Textarea, Badge, Button, EmptyState and ErrorState components are reused.
- Existing currency formatter handles integer minor units and currency-specific fraction digits.
- RoleGuard/AuthGuard and server Admin middleware remain the security boundary; no client role check is treated as authorization.

## API alignment

The client `docs/API-CONTRACT.md` is synchronized from the server contract. Admin event and booking list endpoints are implemented in the server branch `feat/phase-14-admin-management`.

## Verification

Added admin API unit coverage. Local `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` have not been executed in this environment. Run all checks locally before merging.
