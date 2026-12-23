# Phase 9 — Organizer Ticket Type Management CRUD

## Scope

- Organizer Event detail page-এর মধ্যে Ticket Types management section।
- Organizer-owned ticket type list, create, update, activate/deactivate ও delete।
- Server-এর actual routes ব্যবহার:
  - `GET /organizer/events/:eventId/ticket-types`
  - `POST /events/:eventId/ticket-types`
  - `PATCH /ticket-types/:ticketTypeId`
  - `DELETE /ticket-types/:ticketTypeId`
- API returns inventory counters as read-only fields; client এগুলো কখনো submit বা optimistic update করে না।

## Reusable architecture

- Shared `FormInput`, `FormTextarea`, `Modal`, `Table`, `Badge`, `EmptyState`, `ErrorState`, `PageLoader`, `Button` reuse করা হয়েছে।
- Event form-এর description field-ও নতুন shared `FormTextarea` ব্যবহার করছে; label/error rendering duplicate করা হয়নি।
- `src/shared/utils/money.ts` currency-aware minor-unit parser/formatter দেয়। এটি future booking/payment module-এও reuse করা যাবে।
- Existing `queryKeys.ticketTypes` ব্যবহার করা হয়েছে; duplicate query-key namespace তৈরি হয়নি।

## Business rules

- Price input major currency unit-এ; API-তে integer minor unit পাঠানো হয়।
- Currency ISO 4217 code; একই Event-এর সব TicketType-এ একই currency বাধ্যতামূলক।
- Sales start/end event timezone অনুযায়ী convert হয়ে ISO UTC instant হিসেবে পাঠানো হয়।
- Sales end event start-এর পরে হতে পারে না; sales end অবশ্যই sales start-এর পরে।
- Capacity reserved + sold quantity-এর নিচে নামানো যাবে না।
- Available/reserved/sold counters read-only।
- Cancelled/Completed Event-এ management actions disabled; server permission/state checks authoritative।
- TicketType delete করলে booking history বা committed inventory থাকলে server hard-delete না করে deactivate করে। UI response অনুযায়ী আলাদা success message দেখায়।
- Historical booking item snapshot কখনো বর্তমান TicketType price/name দিয়ে overwrite করা হয় না।
- Create/update/delete-এর পর organizer/public ticket query, event, list ও dashboard cache invalidate করা হয়।

## Verification

Run locally from `event-ticket-booking-client-scaffold`:

```bash
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
```

এই implementation environment থেকে local Node build/test চালানো হয়নি; তাই এগুলো user-side verification pending।
