'use client';

import Link from 'next/link';
import type { UserRole } from '@/shared/types/domain.types';
import { RoleNavigation } from '@/shared/components/navigation/RoleNavigation';
import { APP_ROUTES } from '@/shared/constants/routes';

interface DashboardSidebarProps {
  role: UserRole;
  open: boolean;
  onClose: () => void;
}

export function DashboardSidebar({ role, open, onClose }: DashboardSidebarProps) {
  return (
    <>
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      ) : null}

      <aside
        aria-label="Dashboard sidebar"
        className={[
          'border-border fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r',
          'bg-surface px-5 py-6 transition-transform md:sticky md:top-0',
          'md:z-auto md:h-screen md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <Link
          href={APP_ROUTES.home}
          onClick={onClose}
          className="text-foreground mb-10 text-xl font-bold tracking-tight"
        >
          Event<span className="text-brand">ly</span>
        </Link>

        <p className="text-muted mb-3 px-4 text-xs font-semibold tracking-wider uppercase">
          Workspace
        </p>

        <RoleNavigation role={role} onNavigate={onClose} />

        <div className="border-border mt-auto border-t pt-5">
          <p className="text-muted text-xs">
            Signed in as <span className="font-semibold">{role}</span>
          </p>
        </div>
      </aside>
    </>
  );
}
