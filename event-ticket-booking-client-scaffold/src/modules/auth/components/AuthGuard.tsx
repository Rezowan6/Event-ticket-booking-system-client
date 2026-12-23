'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { useAuthStore } from '@/modules/auth/store/auth.store';
import { useAuthBootstrap } from '@/modules/auth/providers/AuthProvider';
import { getSafeReturnTo } from '@/modules/auth/utils/safe-return-to';
import { APP_ROUTES } from '@/shared/constants/routes';

import { InitPageLoader } from '@/shared/components/feedback/InitPageLoader';
import { ErrorState } from '@/shared/components/feedback/ErrorState';

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { retryBootstrap } = useAuthBootstrap();

  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isBootstrapping = useAuthStore((state) => state.isBootstrapping);
  const bootstrapError = useAuthStore((state) => state.bootstrapError);

  const isAuthenticated = Boolean(accessToken && user && user.status === 'ACTIVE');

  useEffect(() => {
    if (!isInitialized || isBootstrapping || bootstrapError || isAuthenticated) {
      return;
    }

    const currentUrl = `${pathname}${window.location.search}`;
    const returnTo = getSafeReturnTo(currentUrl);

    router.replace(`${APP_ROUTES.login}?returnTo=${encodeURIComponent(returnTo)}`);
  }, [bootstrapError, isAuthenticated, isBootstrapping, isInitialized, pathname, router]);

  if (bootstrapError) {
    return (
      <main className="bg-background grid min-h-screen place-items-center px-4">
        <div className="w-full max-w-md">
          <ErrorState
            title="Unable to restore your session"
            message={bootstrapError}
            onRetry={() => void retryBootstrap()}
          />
        </div>
      </main>
    );
  }

  if (!isInitialized || isBootstrapping || !isAuthenticated) {
    return <InitPageLoader />;
  }

  return children;
}
