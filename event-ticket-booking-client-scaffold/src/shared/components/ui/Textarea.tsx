import type { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ invalid = false, className = '', ...props }: TextareaProps) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || props['aria-invalid']}
      className={[
        'bg-surface text-foreground w-full resize-y rounded-xl border px-4 py-3 text-sm',
        'placeholder:text-muted focus:border-brand focus:outline-none',
        'focus:ring-brand/15 focus:ring-2',
        invalid ? 'border-red-500' : 'border-border',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      ].join(' ')}
    />
  );
}
