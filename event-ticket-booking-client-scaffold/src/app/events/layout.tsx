import type { ReactNode } from 'react';
import { PublicHeader } from '@/shared/components/layout/PublicHeader';
import { PublicFooter } from '@/shared/components/layout/PublicFooter';

export default function EventsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background text-foreground min-h-screen">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      <PublicFooter />
    </div>
  );
}
