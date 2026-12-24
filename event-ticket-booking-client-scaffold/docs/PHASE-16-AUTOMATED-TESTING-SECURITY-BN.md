# Phase 16 — Automated Testing, Security & Performance Review (Client)

## Implemented

- Added Playwright E2E configuration with isolated desktop Chromium and mobile Chromium projects.
- Added public homepage discovery/navigation smoke coverage.
- Added login and registration accessibility smoke coverage for headings and labelled form controls.
- Added keyboard navigation focus coverage.
- Added mobile viewport horizontal-overflow coverage.
- Added private-route reload coverage: an unavailable/expired refresh cookie cannot render protected dashboard content and redirects to login.
- Added access-token storage security tests confirming the access token is kept in module memory and is not written to localStorage/sessionStorage.
- Added checkout validation security tests for duplicate ticket types, client-supplied monetary fields and aggregate ticket quantity limits.
- Existing unit coverage remains in place for safe returnTo handling, auth store lifecycle, booking checkout idempotency header, event/ticket schemas, ticket APIs and admin APIs.

## Security decisions

- No access token persistence was introduced; refresh token remains cookie-managed by the server.
- Checkout schema rejects client-supplied pricing/total fields. Server remains the source of truth for price, inventory, payment status and ownership.
- E2E tests do not use production credentials or real payment providers.

## CI

The client GitHub Actions workflow runs dependency installation, TypeScript typecheck, ESLint, Vitest unit tests, production build, Chromium installation and Playwright E2E tests.

## Remaining manual release checks

- Verify organizer cross-resource denial and Admin role changes against a staging server with seeded role accounts.
- Verify Stripe Checkout and webhook round-trip using Stripe test mode.
- Run an accessibility audit with real assistive technology and review production bundle output against deployment budgets.
- Run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build` and `npm run test:e2e` locally before release.
