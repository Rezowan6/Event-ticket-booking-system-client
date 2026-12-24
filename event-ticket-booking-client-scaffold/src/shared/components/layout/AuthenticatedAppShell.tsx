'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, Menu, Ticket, UserRound, X } from 'lucide-react';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { RoleNavigation } from '@/shared/components/navigation/RoleNavigation';
import { Breadcrumbs } from '@/shared/components/navigation/Breadcrumbs';
import { ThemeToggle } from '@/shared/components/theme/ThemeToggle';
import { Button } from '@/shared/components/ui/Button';
import { APP_ROUTES } from '@/shared/constants/routes';

export function AuthenticatedAppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const { logout } = useAuthActions();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  if (!user) return null;

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
    } catch {
      // The auth mutation clears local state even if the network request fails.
    } finally {
      router.replace(APP_ROUTES.login);
    }
  };
  const currentSegment = pathname.split('/').filter(Boolean).slice(-1)[0]?.replaceAll('-', ' ') ?? 'Workspace';

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-5"><span className="grid size-9 place-items-center rounded-xl bg-brand text-brand-foreground"><Ticket size={19} /></span><span className="text-sm font-bold tracking-tight">Event Ticket Booking</span></div>
        <div className="flex-1 overflow-y-auto p-3"><p className="px-3 pb-3 pt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">{user.role.toLowerCase()} workspace</p><RoleNavigation role={user.role} /></div>
        <div className="border-t border-border p-4"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted">{user.email}</p><Button variant="ghost" className="mt-3 w-full justify-start" disabled={logout.isPending} onClick={() => void handleLogout()}><LogOut size={16} /> Sign out</Button></div>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur-xl sm:px-6">
          <button type="button" className="rounded-lg p-2 text-muted hover:bg-surface-muted lg:hidden" aria-label="Open navigation" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(true)}><Menu size={21} /></button>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold capitalize">{currentSegment}</p><p className="hidden text-xs text-muted sm:block">{user.email}</p></div>
          <Link href="/profile" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" aria-label="Open my profile"><UserRound size={17} /><span className="hidden sm:inline">Profile</span></Link><ThemeToggle /><Button variant="ghost" size="sm" className="hidden sm:inline-flex" disabled={logout.isPending} onClick={() => void handleLogout()}><LogOut size={16} /> Sign out</Button>
        </header>
        {mobileMenuOpen ? <div className="fixed inset-0 z-50 lg:hidden"><button type="button" aria-label="Close navigation overlay" className="absolute inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} /><aside className="absolute inset-y-0 left-0 flex w-[min(19rem,85vw)] flex-col border-r border-border bg-surface shadow-2xl"><div className="flex h-16 items-center justify-between border-b border-border px-5"><span className="font-semibold">Navigation</span><button type="button" aria-label="Close navigation" className="rounded-lg p-2 hover:bg-surface-muted" onClick={() => setMobileMenuOpen(false)}><X size={19} /></button></div><div className="flex-1 overflow-y-auto p-3"><RoleNavigation role={user.role} onNavigate={() => setMobileMenuOpen(false)} /></div><div className="border-t border-border p-4"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-muted">{user.email}</p><Button variant="ghost" className="mt-3 w-full justify-start" disabled={logout.isPending} onClick={() => void handleLogout()}><LogOut size={16} /> Sign out</Button></div></aside></div> : null}
        <main className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-10"><Breadcrumbs />{children}</main>
        <nav aria-label="Mobile bottom navigation" className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 rounded-2xl border border-border bg-surface/95 p-2 shadow-[0_8px_32px_-8px_rgb(0_0_0/0.25)] backdrop-blur-xl lg:hidden"><RoleNavigation role={user.role} compact /></nav>
      </div>
    </div>
  );
}
