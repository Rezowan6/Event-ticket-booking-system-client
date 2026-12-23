import type { ReactNode } from 'react';
import { AuthGuard } from '@/modules/auth/components/AuthGuard';
import { RoleGuard } from '@/modules/auth/components/RoleGuard';
import { AuthenticatedAppShell } from '@/shared/components/layout/AuthenticatedAppShell';
export default function AttendeeLayout({ children }: { children: ReactNode }) { return <AuthGuard><RoleGuard allowedRoles={['ATTENDEE']}><AuthenticatedAppShell>{children}</AuthenticatedAppShell></RoleGuard></AuthGuard>; }