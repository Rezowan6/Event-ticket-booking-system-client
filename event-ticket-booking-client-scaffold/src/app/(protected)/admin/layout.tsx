import type { ReactNode } from 'react';
import { AuthGuard } from '@/modules/auth/components/AuthGuard';
import { RoleGuard } from '@/modules/auth/components/RoleGuard';
import { AuthenticatedAppShell } from '@/shared/components/layout/AuthenticatedAppShell';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <RoleGuard allowedRoles={['ADMIN']}>
        <AuthenticatedAppShell>{children}</AuthenticatedAppShell>
      </RoleGuard>
    </AuthGuard>
  );
}
