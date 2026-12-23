# Phase 11 — Stripe Return Pages ও Webhook-driven Booking Status

## Implemented
- `/checkout/success?bookingId=...` এবং `/checkout/cancel?bookingId=...` App Router pages।
- Authenticated `GET /bookings/:bookingId` দিয়ে current attendee-এর booking status fetch।
- `PENDING_PAYMENT` থাকলে ৩ সেকেন্ড interval-এ status refresh; terminal status এলে polling বন্ধ।
- Confirmed, pending, expired, cancelled, completed, payment-review, refund-pending ও refunded state UI।
- Cancel return-কে payment failure বা booking cancellation ধরে নেওয়া হয় না।
- Existing booking detail query key, shared Badge/Button/ErrorState/PageLoader এবং currency formatter reuse।

## Security / correctness
- `session_id` query parameter client-side payment proof হিসেবে ব্যবহৃত হয় না।
- Success/cancel URL কখনো booking/payment status mutate করে না।
- Backend-এর authenticated booking detail endpoint buyer ownership enforce করে।
- Stripe webhook-ই payment state transition-এর authoritative mechanism; client শুধু persisted server state দেখায়।
- No client-supplied payment status, amount, or webhook simulation.

## Verified backend contract
- `GET /bookings/:bookingId` authenticated route exists.
- Booking service fetches only the current buyer's booking and lazily expires an elapsed pending hold.
- Server checkout creates success URL `/checkout/success?bookingId=...&session_id={CHECKOUT_SESSION_ID}` and cancel URL `/checkout/cancel?bookingId=...`.
- Checkout response includes bookingId, bookingCode, status, holdExpiresAt, checkoutUrl, totalAmount, currency, items and payments.

## Verification
Local typecheck, lint, unit tests and production build have not been run in this environment. Run all four in the client workspace before deployment.
