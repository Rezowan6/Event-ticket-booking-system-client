'use client';
import { RoleDashboardWelcome } from '@/modules/dashboard/components/RoleDashboardWelcome';
import { useAuthStore } from '@/modules/auth/store/auth.store';

export default function OrganizerDashboardPage() {
  const user = useAuthStore((state) => state.user);
  return user ? <RoleDashboardWelcome role="ORGANIZER" name={user.name} /> : null;
}
