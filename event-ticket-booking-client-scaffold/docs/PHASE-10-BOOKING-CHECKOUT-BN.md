# Phase 10 — Booking Checkout UI & Idempotent Request

## Scope
- Public event details page-এ attendee ticket quantity selector ও booking summary।
- Current public ticket availability/sales window দেখানো।
- Attendee-only checkout action; non-attendee user-এর জন্য login/role guidance।
- `POST /bookings/checkout` with `Idempotency-Key` header।
- Request body contains only `items: [{ ticketTypeId, quantity }]`; no client price, amount, buyer, organizer or payment/booking status.
- Server response-এর Stripe Checkout URL HTTPS + `checkout.stripe.com` host যাচাই করে redirect।
- Sold-out/inventory conflicts এ availability refresh; ambiguous network/timeout retry same key ব্যবহার করে।
- Mutation retry automatic নয়।

## Reusable architecture
- `shared/components/ui/QuantityStepper.tsx`: reusable controlled quantity control.
- `shared/utils/money.ts`: shared currency formatting and precision (Phase 9 typecheck fix).
- Existing Button, EmptyState, PageLoader and API client/query-key factories reused.
- Booking API, hook, schema, selection/idempotency helpers feature boundary-তে রাখা হয়েছে; UI component-এ HTTP logic নেই।

## Server contract verified
- `POST /bookings/checkout` requires authenticated `ATTENDEE`.
- Body strict schema: 1–10 unique ticket type IDs, positive integer quantities; total quantity capped by `MAX_TICKETS_PER_BOOKING` (server default 10).
- `Idempotency-Key` required; 8–128 chars, allowed chars `A-Z a-z 0-9 . _ : -`.
- Server resolves ticket price/currency and atomically reserves inventory; Stripe session URL is returned.
- Public ticket types are filtered by active sales window. Sold-out types can still be returned with `availableQuantity: 0`.
- No server code was modified in this phase.

## Verification
- Added Vitest coverage for schema, price-free payload, quantity/inventory summary, currency mismatch, safe Stripe URL and idempotency key format.
- Local typecheck/lint/test/build must be run in the client workspace; not claimed as passed by this commit.
