import type { SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({ invalid = false, className = '', children, ...props }: SelectProps) {
  return (
    <select
      {...props}
      aria-invalid={invalid || props['aria-invalid']}
      className={[
        'bg-surface text-foreground w-full rounded-xl border px-4 py-3 text-sm',
        'focus:border-brand focus:ring-brand/15 focus:ring-2 focus:outline-none',
        invalid ? 'border-red-500' : 'border-border',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      ].join(' ')}
    >
      {children}
    </select>
  );
}
