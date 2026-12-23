import type { ReactNode } from 'react';
import type { PaginationMeta } from '@/shared/types/api.types';
import { Button } from '@/shared/components/ui/Button';
export function AdminPageFrame({ title, description, filters, children }: { title: string; description: string; filters?: ReactNode; children: ReactNode }) {
  return <section className="space-y-5"><header><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Platform administration</p><h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1><p className="mt-2 text-sm text-muted">{description}</p></header>{filters ? <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">{filters}</div> : null}{children}</section>;
}
export function AdminPagination({ meta, onPageChange }: { meta: PaginationMeta; onPageChange: (page: number) => void }) {
  return <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-sm text-muted"><span>Showing page {meta.page} of {Math.max(meta.totalPages, 1)} · {meta.totalItems} records</span><div className="flex gap-2"><Button size="sm" variant="outline" disabled={meta.page <= 1} onClick={() => onPageChange(meta.page - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={meta.page >= meta.totalPages} onClick={() => onPageChange(meta.page + 1)}>Next</Button></div></div>;
}
