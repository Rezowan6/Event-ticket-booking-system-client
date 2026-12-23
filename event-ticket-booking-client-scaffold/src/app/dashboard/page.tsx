'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthGuard } from '@/modules/auth/components/AuthGuard';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { getRoleLandingPath } from '@/modules/auth/config/role-routes';
import { InitPageLoader } from '@/shared/components/feedback/InitPageLoader';

function DashboardRedirect() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const initialized = useAuthStore((state) => state.isInitialized);
  useEffect(() => {
    if (initialized && user) router.replace(getRoleLandingPath(user.role));
  }, [initialized, router, user]);
  return <InitPageLoader />;
}

export default function DashboardDispatcherPage() {
  return (
    <AuthGuard>
      <DashboardRedirect />
    </AuthGuard>
  );
}
