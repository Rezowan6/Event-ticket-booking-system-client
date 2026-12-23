import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="border-border bg-surface flex min-h-60 flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-10 text-center">
      {icon ? <div className="text-muted mb-4">{icon}</div> : null}

      <h3 className="text-foreground text-base font-semibold">{title}</h3>

      {description ? (
        <p className="text-muted mt-2 max-w-md text-sm leading-6">{description}</p>
      ) : null}

      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
