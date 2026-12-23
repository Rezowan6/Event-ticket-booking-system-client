import type { ReactNode } from 'react';
import { AuthGuard } from '@/modules/auth/components/AuthGuard';
import { RoleGuard } from '@/modules/auth/components/RoleGuard';
import { AuthenticatedAppShell } from '@/shared/components/layout/AuthenticatedAppShell';
export default function OrganizerLayout({ children }: { children: ReactNode }) { return <AuthGuard><RoleGuard allowedRoles={['ORGANIZER']}><AuthenticatedAppShell>{children}</AuthenticatedAppShell></RoleGuard></AuthGuard>; }