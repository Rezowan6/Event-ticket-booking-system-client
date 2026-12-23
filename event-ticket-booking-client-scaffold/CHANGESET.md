# Phase 0 + Phase 1 Change Set

## NEW FILES — copy into the client repository root

### Phase 0 documents
- `docs/CLIENT-ROUTES.md`
- `docs/CLIENT-API-MAPPING.md`
- `docs/UI-FLOW.md`
- `docs/API-CONTRACT-ISSUES.md`

### Phase 1 app foundation
- `src/app/layout.tsx`
- `src/app/globals.css`
- `src/app/providers.tsx`
- `src/app/page.tsx`
- `src/app/loading.tsx`
- `src/app/not-found.tsx`
- `src/app/error.tsx`
- `src/app/global-error.tsx`
- `src/app/icon.svg`
- `src/shared/config/env.ts`
- `src/shared/config/server-env.ts`
- `src/shared/lib/cn.ts`
- `src/shared/components/theme/ThemeToggle.tsx`
- `src/services/query/queryDefaults.ts`
- `src/services/query/queryClient.ts`
- `vitest.config.ts`
- `tests/setup.ts`
- `tests/unit/cn.test.ts`
- `.env.example`
- `.prettierrc.json`
- `README-PHASE-0-1-INSTRUCTIONS.md`

## UPDATE FILES — merge only these parts

### `package.json`
Merge the dependency install commands and the scripts object shown in `README-PHASE-0-1-INSTRUCTIONS.md`. Keep the Next.js/React versions that `create-next-app` generated. Do not replace the entire package file.

### `.gitignore`
Ensure the environment patterns contain `.env*` and `!.env.example`. Preserve all other generated ignore rules.

### `tsconfig.json`
Keep TypeScript strict mode enabled, preserve the `@/*` alias, and keep `noEmit: true`. The generated Next.js config already provides most of this.

## DELETE FILES

None. The repository currently contains documentation only; there is no existing client application code to remove.

## PRESERVED FILES

- `doc/EVENT-TICKET-BOOKING-CLIENT-IMPLEMENTATION-PHASE-PLAN-BN.md`
- `doc/API-CONTRACT.md`
- `.git/` and all user Git history/configuration

No files are pushed or committed by this change set.
