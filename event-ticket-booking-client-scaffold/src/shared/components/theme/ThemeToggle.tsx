'use client';

import { SunMoon } from 'lucide-react';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      aria-label="Toggle light and dark theme"
      className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition hover:border-brand/40 hover:text-brand"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      title="Toggle light and dark theme"
      type="button"
    >
      <SunMoon aria-hidden="true" size={18} />
    </button>
  );
}
