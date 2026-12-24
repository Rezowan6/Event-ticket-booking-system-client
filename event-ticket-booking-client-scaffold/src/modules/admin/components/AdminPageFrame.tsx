import type { ReactNode } from 'react';
import type { PaginationMeta } from '@/shared/types/api.types';
import { Button } from '@/shared/components/ui/Button';
export function AdminPageFrame({
  title,
  description,
  filters,
  children,
}: {
  title: string;
  description: string;
  filters?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-5">
      <header>
        <p className="text-brand text-xs font-bold tracking-[0.18em] uppercase">
          Platform administration
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="text-muted mt-2 text-sm">{description}</p>
      </header>
      {filters ? (
        <div className="border-border bg-surface grid gap-3 rounded-2xl border p-4 sm:grid-cols-2 lg:grid-cols-4">
          {filters}
        </div>
      ) : null}
      {children}
    </section>
  );
}
export function AdminPagination({
  meta,
  onPageChange,
}: {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="border-border text-muted flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm">
      <span>
        Showing page {meta.page} of {Math.max(meta.totalPages, 1)} · {meta.totalItems} records
      </span>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
        >
          Previous
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPageChange(meta.page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
