'use client';
import { RoleDashboardWelcome } from '@/modules/dashboard/components/RoleDashboardWelcome';
import { useAuthStore } from '@/modules/auth/store/auth.store';

export default function AttendeeDashboardPage() {
  const user = useAuthStore((state) => state.user);
  return user ? <RoleDashboardWelcome role="ATTENDEE" name={user.name} /> : null;
}
