# Applying Phase 0 + Phase 1

This bundle contains the NEW Phase 0/1 documents and starter files. It does not contain an entire client application and it has not been pushed to GitHub.

## 1. Create a local working copy

```powershell
git clone https://github.com/Rezowan6/Event-ticket-booking-system-client.git
cd Event-ticket-booking-system-client
```

The repository currently contains documentation only. Keep its existing `doc/` folder and files.

## 2. Scaffold Next.js into a temporary sibling folder

Run this from the parent directory that contains the cloned repository:

```powershell
Set-Location ..
npx create-next-app@latest event-ticket-booking-client-scaffold --typescript --eslint --tailwind --app --src-dir --import-alias "@/*" --use-npm
```

When the CLI asks whether to use recommended options, use the explicit options above and keep the default bundler choice. Next.js currently requires Node.js 20.9 or newer; use a supported current Node LTS release.

Copy scaffold files into the cloned repository root while preserving its `.git` directory and existing `doc/` folder:

```powershell
Set-Location .\Event-ticket-booking-system-client
Get-ChildItem -Force ..\event-ticket-booking-client-scaffold | Where-Object { $_.Name -ne '.git' } | Copy-Item -Destination . -Recurse -Force
Remove-Item ..\event-ticket-booking-client-scaffold -Recurse -Force
```

If you are already inside the repository, adjust the relative paths to point to the sibling scaffold folder. Do not copy the scaffold's `.git` folder (the generated Next.js project should not be a separate Git repository).

## 3. Overlay this bundle

Extract the ZIP into the cloned repository root and allow the Phase 0/1 files to be added/replaced. These files are newly generated scaffold files; the existing `doc/` files are not replaced.

## 4. Install the complete planned dependency set

The scaffold already installs `next`, `react`, `react-dom`, TypeScript, ESLint and Tailwind integration. Install the feature/runtime packages now:

```powershell
npm install @tanstack/react-query axios zustand zod react-hook-form @hookform/resolvers @react-oauth/google dayjs lucide-react clsx tailwind-merge react-hot-toast @tanstack/react-table recharts qrcode.react next-themes
```

Install tooling and test packages:

```powershell
npm install -D @tanstack/react-query-devtools prettier prettier-plugin-tailwindcss vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event msw @playwright/test
```

`create-next-app` already manages the compatible Tailwind/PostCSS packages. Do not install a second Tailwind version or create an old Tailwind v3 config on top of the Tailwind v4 scaffold.

Stripe frontend packages are intentionally not installed. The server creates a hosted Checkout URL; the client redirects to it and never handles card data.

## 5. Update package scripts

Keep the generated `package.json` dependencies and package versions. Merge these scripts into its existing `scripts` object (do not replace the entire package file):

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint .",
  "typecheck": "tsc --noEmit",
  "format": "prettier --write .",
  "format:check": "prettier --check .",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test"
}
```

Ensure `tsconfig.json` keeps `strict: true`, `noEmit: true`, and the `@/*` alias. Do not change generated Next/PostCSS config unless the scaffold reports a configuration error.

## 6. Configure local environment

Copy the safe template and edit values as needed:

```powershell
Copy-Item .env.example .env.local
```

For local backend development, keep:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
SERVER_API_BASE_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
NEXT_PUBLIC_SUPPORT_EMAIL=
```

Never put database credentials, JWT secrets, refresh tokens, Stripe secrets, or email provider keys in the client project. `.env.local` must remain ignored by Git.

## 7. Ensure `.gitignore` keeps the environment template

In the generated `.gitignore`, make sure the env section contains:

```gitignore
.env*
!.env.example
```

Do not remove the rest of the generated ignore rules.

## 8. Validate Phase 0 + Phase 1

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

Open `http://localhost:3000`. Confirm the landing page loads and the light/dark toggle works. Run `npx playwright install chromium` when you begin adding/running E2E tests in the later testing phase.

## 9. What is intentionally not implemented yet

- No auth forms, token refresh interceptor, or protected role layouts yet (Phases 2–6).
- No event discovery, CRUD, ticket checkout, booking history, or dashboard API integration yet (later feature phases).
- Admin event list, Admin booking list and Organizer event-booking list are marked as backend blockers in `docs/API-CONTRACT-ISSUES.md`.
- Nothing is committed or pushed by this bundle. Review and commit from your local repository when you are ready.
