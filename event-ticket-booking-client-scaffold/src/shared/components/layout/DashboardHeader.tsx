'use client';

import { Menu } from 'lucide-react';
import { Button } from '@/shared/components/ui/Button';
import { Breadcrumbs } from '@/shared/components/navigation/Breadcrumbs';

interface DashboardHeaderProps {
  title: string;
  description?: string;
  onMenuClick: () => void;
}

export function DashboardHeader({ title, description, onMenuClick }: DashboardHeaderProps) {
  return (
    <header className="border-border bg-surface border-b px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex items-start gap-4">
        <Button
          variant="outline"
          size="sm"
          className="mt-1 md:hidden"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={18} />
        </Button>

        <div className="min-w-0 flex-1">
          <Breadcrumbs />
          <h1 className="text-foreground text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>

          {description ? <p className="text-muted mt-1 text-sm">{description}</p> : null}
        </div>
      </div>
    </header>
  );
}
