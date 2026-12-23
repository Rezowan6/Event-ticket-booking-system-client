'use client';

import { useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CalendarPlus, Eye, Pencil, Plus } from 'lucide-react';
import { useOrganizerEvents } from '../hooks/use-organizer-events';
import { getOrganizerEventErrorMessage } from '../utils/event-api-error';
import type { EventStatus } from '@/shared/types/domain.types';
import { APP_ROUTES } from '@/shared/constants/routes';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Select } from '@/shared/components/ui/Select';

const statusOptions: { label: string; value: EventStatus | '' }[] = [
  { label: 'All statuses', value: '' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Published', value: 'PUBLISHED' },
  { label: 'Cancelled', value: 'CANCELLED' },
  { label: 'Completed', value: 'COMPLETED' },
];
const statusVariant = (status: EventStatus) => ({
  DRAFT: 'warning',
  PUBLISHED: 'success',
  CANCELLED: 'danger',
  COMPLETED: 'default',
})[status] as 'warning' | 'success' | 'danger' | 'default';

export function OrganizerEventsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get('status') as EventStatus | null;
  const status = statusOptions.some((option) => option.value === statusParam) ? statusParam ?? undefined : undefined;
  const pageParam = Number(searchParams.get('page') ?? 1);
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const params = useMemo(() => ({ status, page, pageSize: 12 }), [status, page]);
  const eventsQuery = useOrganizerEvents(params);
  const totalPages = eventsQuery.data?.meta.totalPages ?? 1;

  function updateQuery(next: { status?: EventStatus; page?: number }) {
    const query = new URLSearchParams(searchParams.toString());
    if (next.status) query.set('status', next.status);
    else if ('status' in next) query.delete('status');
    if (next.page && next.page > 1) query.set('page', String(next.page));
    else if ('page' in next) query.delete('page');
    const queryString = query.toString();
    router.replace(queryString ? pathname + '?' + queryString : pathname, { scroll: false });
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Organizer workspace</p><h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">My events</h1><p className="mt-2 text-sm text-muted">Create events and manage their publication lifecycle.</p></div>
        <Button onClick={() => router.push(APP_ROUTES.organizer.createEvent)}><Plus size={17} /> Create event</Button>
      </div>
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="font-semibold text-foreground">Event catalogue</h2><p className="mt-1 text-xs text-muted">{eventsQuery.data?.meta.totalItems ?? 0} events in this view</p></div>
        <div className="w-full sm:max-w-52"><label htmlFor="event-status" className="mb-1.5 block text-xs font-medium text-muted">Filter by status</label><Select id="event-status" value={status ?? ''} onChange={(event) => updateQuery({ status: (event.target.value || undefined) as EventStatus | undefined, page: 1 })}>{statusOptions.map((option) => <option key={option.value || 'all'} value={option.value}>{option.label}</option>)}</Select></div>
      </div>
      {eventsQuery.isPending ? <PageLoader label="Loading your events..." /> : null}
      {eventsQuery.isError ? <ErrorState title="Unable to load events" message={getOrganizerEventErrorMessage(eventsQuery.error)} onRetry={() => void eventsQuery.refetch()} /> : null}
      {eventsQuery.isSuccess && eventsQuery.data.data.length === 0 ? <EmptyState icon={<CalendarPlus size={30} />} title={status ? 'No events with this status' : 'You have not created an event yet'} description="Create your first event. It will start as a draft and will not appear in public discovery until published." action={<Button onClick={() => router.push(APP_ROUTES.organizer.createEvent)}><Plus size={16} /> Create event</Button>} /> : null}
      {eventsQuery.isSuccess && eventsQuery.data.data.length > 0 ? (
        <>
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(8rem,0.8fr)_minmax(8rem,0.8fr)_auto] gap-4 border-b border-border bg-background px-5 py-3 text-xs font-semibold uppercase tracking-wide text-muted md:grid"><span>Event</span><span>Starts</span><span>Status</span><span className="text-right">Actions</span></div>
            <div className="divide-y divide-border">
              {eventsQuery.data.data.map((event) => (
                <article key={event.id} className="grid gap-3 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1.6fr)_minmax(8rem,0.8fr)_minmax(8rem,0.8fr)_auto] md:items-center md:gap-4">
                  <div className="min-w-0"><Link href={APP_ROUTES.organizer.event(event.id)} className="font-semibold text-foreground hover:text-brand">{event.title}</Link><p className="mt-1 truncate text-xs text-muted">{event.venue}, {event.city}</p></div>
                  <p className="text-sm text-muted">{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: event.timezone }).format(new Date(event.startsAt))}</p>
                  <div><Badge variant={statusVariant(event.status)}>{event.status.toLowerCase().replace('_', ' ')}</Badge></div>
                  <div className="flex gap-2 md:justify-end"><Button size="sm" variant="outline" onClick={() => router.push(APP_ROUTES.organizer.event(event.id))}><Eye size={15} /><span className="md:hidden lg:inline">View</span></Button><Button size="sm" variant="ghost" onClick={() => router.push(APP_ROUTES.organizer.editEvent(event.id))}><Pencil size={15} /><span className="md:hidden lg:inline">Edit</span></Button></div>
                </article>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between"><p className="text-sm text-muted">Page {eventsQuery.data.meta.page} of {Math.max(totalPages, 1)}</p><div className="flex gap-2"><Button size="sm" variant="outline" disabled={page <= 1} onClick={() => updateQuery({ page: page - 1 })}>Previous</Button><Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => updateQuery({ page: page + 1 })}>Next</Button></div></div>
        </>
      ) : null}
    </section>
  );
}
