'use client';

import { useState, type ReactNode } from 'react';
import type { UserRole } from '@/shared/types/domain.types';
import { DashboardSidebar } from './DashboardSidebar';
import { DashboardHeader } from './DashboardHeader';

interface DashboardShellProps {
  role: UserRole;
  title: string;
  description?: string;
  children: ReactNode;
}

export function DashboardShell({ role, title, description, children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="bg-background min-h-screen md:flex">
      <DashboardSidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="min-w-0 flex-1">
        <DashboardHeader
          title={title}
          description={description}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
