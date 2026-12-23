'use client';
import { RoleDashboardWelcome } from '@/modules/dashboard/components/RoleDashboardWelcome';
import { useAuthStore } from '@/modules/auth/store/auth.store';

export default function AdminDashboardPage() {
  const user = useAuthStore((state) => state.user);
  return user ? <RoleDashboardWelcome role="ADMIN" name={user.name} /> : null;
}
