'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import type { UserRole } from '@/shared/types/domain.types';
import { APP_ROUTES } from '@/shared/constants/routes';
import { Button } from '@/shared/components/ui/Button';

export function RoleGuard({ allowedRoles, children }: { allowedRoles: readonly UserRole[]; children: ReactNode }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const allowed = Boolean(user && allowedRoles.includes(user.role));

  useEffect(() => {
    if (user && !allowed) router.replace(APP_ROUTES.forbidden);
  }, [allowed, router, user]);

  if (!user || !allowed) {
    return (
      <main className="grid min-h-[60vh] place-items-center px-5 py-12">
        <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-7 text-center shadow-[var(--shadow-soft)]">
          <div className="mx-auto grid size-12 place-items-center rounded-full bg-red-500/10 text-lg font-bold text-red-500">!</div>
          <h1 className="mt-4 text-xl font-semibold text-foreground">Access restricted</h1>
          <p className="mt-2 text-sm leading-6 text-muted">This page is not available for your account role.</p>
          <Button className="mt-5" onClick={() => router.replace(APP_ROUTES.dashboard)}>Go to my dashboard</Button>
        </section>
      </main>
    );
  }
  return children;
}
