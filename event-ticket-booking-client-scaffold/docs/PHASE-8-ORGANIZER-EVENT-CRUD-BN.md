# Phase 8 — Organizer Event Management CRUD

## Implemented scope

- Organizer-owned event list from `GET /organizer/events`, with status filter and server pagination.
- Owner event detail from `GET /organizer/events/:eventId`.
- Create draft through `POST /events`.
- Update event fields through `PATCH /events/:eventId`.
- Publish/cancel dedicated state transitions.
- Draft delete with server-side dependency/ownership validation.
- React Hook Form + Zod validation and API field-error mapping.
- Cache invalidation for organizer lists/details, public event lists/details and dashboard.

## Security and business rules

- The client never sends `organizerId`, `status`, or `slug` in create/update payloads.
- Inventory, ticket quantities and sales state are not editable from this event form.
- Client role guard is only a UX layer. API ownership/authorization is authoritative.
- Publish and cancel use dedicated endpoints, not a generic status update.
- Delete is offered for drafts only; server still validates historical dependencies and ownership.
- HTTP 403/404/409 messages are displayed from the normalized API error. Server field errors are mapped to form fields.

## Local verification

Run from `event-ticket-booking-client-scaffold`:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

These commands must pass locally before treating Phase 8 as verified. The GitHub implementation has not been executed in the user's local environment.
