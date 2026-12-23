# Phase 13 — Organizer Ticket Check-in

## Scope
এই phase-এ verified server API অনুযায়ী Organizer-এর event-specific one-time ticket check-in UI যোগ হয়েছে।

## Implemented
- Organizer route: `/organizer/events/:eventId/check-in`
- `POST /events/:eventId/check-in` request body: `{ ticketCode }`
- Client-side format validation: exactly 64 lowercase hexadecimal characters.
- QR scanner থেকে পাওয়া payload paste করার input; আলাদা QR scanning dependency যোগ করা হয়নি।
- Successful response-এ attendee name, ticket type, booking reference এবং checked-in time দেখানো হয়।
- Success-এর পর event ticket list এবং dashboard query invalidation।
- Duplicate/used, cancelled, unpaid, invalid ticket, event window closed এবং ownership errors server response অনুযায়ী দেখানো হয়।

## Security
- Organizer event ID URL থেকে নেয়; authorization server enforce করে।
- Client attendee email বা bearer ticket code result UI-তে প্রকাশ করে না।
- Ticket code request body ছাড়া অন্য কোথাও রাখা, log করা বা analytics-এ পাঠানো হয় না।
- Check-in result optimistic ভাবে success দেখায় না; server response না পাওয়া পর্যন্ত success UI নেই।
- Atomic one-time check-in server transaction-এর দায়িত্ব; client-side duplicate prevention security boundary নয়।

## Backend contract checked
- `POST /events/:eventId/check-in` is authenticated and Organizer-only.
- Body schema requires a 64-character lowercase hexadecimal `ticketCode`.
- Server verifies event ownership, event time window, ticket active state, confirmed booking, succeeded payment, and one-time use atomically.
- The route returns the checked-in ticket snapshot.

## Verification
Local `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` remain to be run in the client workspace.
