import { APP_ROUTES } from '@/shared/constants/routes';
import type { UserRole } from '@/shared/types/domain.types';
export const ROLE_LANDING_ROUTES: Record<UserRole, string> = {
  ATTENDEE: APP_ROUTES.attendee.dashboard,
  ORGANIZER: APP_ROUTES.organizer.dashboard,
  ADMIN: APP_ROUTES.admin.dashboard,
};
export function getRoleLandingPath(role: UserRole | null | undefined): string {
  return role ? ROLE_LANDING_ROUTES[role] : APP_ROUTES.home;
}