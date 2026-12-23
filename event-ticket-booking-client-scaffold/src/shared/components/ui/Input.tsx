import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ invalid = false, className = '', ...props }: InputProps) {
  return (
    <input
      {...props}
      aria-invalid={invalid || props['aria-invalid']}
      className={[
        'bg-surface text-foreground w-full rounded-xl border px-4 py-3 text-sm',
        'placeholder:text-muted transition-colors',
        'focus:border-brand focus:ring-brand/15 focus:ring-2 focus:outline-none',
        invalid ? 'border-red-500' : 'border-border',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      ].join(' ')}
    />
  );
}
