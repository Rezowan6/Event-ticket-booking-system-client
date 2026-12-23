import type { ReactNode } from 'react';
import { PublicHeader } from '@/shared/components/layout/PublicHeader';
import { PublicFooter } from '@/shared/components/layout/PublicFooter';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="bg-background flex min-h-screen flex-col">
      <PublicHeader />

      <main className="flex flex-1 items-center justify-center px-4 py-12">{children}</main>

      <PublicFooter />
    </div>
  );
}
