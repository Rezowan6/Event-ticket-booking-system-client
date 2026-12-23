# Phase 6 — Role Guards, Dashboard Routing ও Navigation

## Implemented
- ATTENDEE, ORGANIZER, ADMIN role অনুযায়ী central landing map ও /dashboard dispatcher।
- Role-specific route layouts-এ AuthGuard এবং RoleGuard।
- Desktop fixed sidebar, mobile drawer এবং safe-area-aware mobile bottom navigation।
- Role-based menu ও active route indication।
- Email/password এবং Google login success-এ safe returnTo; returnTo না থাকলে role dashboard।
- Dashboard-এ authenticated user name; fake metrics বা fake bookings নেই।
- Feature routes-এ স্পষ্ট placeholder copy; mock API বা অসম্পূর্ণ action নেই।

## Security
- Client guards কেবল UX protection; backend authorization/ownership checks অপরিহার্য।
- Role /auth/me response থেকে আসে; role selector বা client-side role persistence নেই।
- Access token memory-only এবং refresh token HttpOnly cookie-তেই থাকে।
- Safe return path external, protocol-relative এবং backslash-containing URL reject করে।

## Local verification
Run npm ci, npm run typecheck, npm run lint, npm run test, npm run build.
GoogleLogin-এর installed type surface অনুযায়ী onSuccess এবং onError callback ব্যবহার করা হয়েছে; unsupported popup/script callbacks বাদ দেওয়া হয়েছে।
