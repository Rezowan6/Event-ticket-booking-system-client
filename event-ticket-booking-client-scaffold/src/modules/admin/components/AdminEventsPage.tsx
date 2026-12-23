'use client';
import { useState } from 'react';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/Table';
import { Badge } from '@/shared/components/ui/Badge';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import type { EventCategory, EventStatus } from '@/shared/types/domain.types';
import type { AdminListParams } from '../types/admin.types';
import { useAdminEvents } from '../hooks/use-admin-queries';
import { AdminPageFrame, AdminPagination } from './AdminPageFrame';
export function AdminEventsPage() {
  const [params, setParams] = useState<AdminListParams>({ page: 1, pageSize: 10 });
  const query = useAdminEvents(params);
  const patch = (value: Partial<AdminListParams>) => setParams((current) => ({ ...current, ...value, page: 1 }));
  return <AdminPageFrame title="Platform events" description="Read-only overview of all events, organizers, ticket inventory and issued-ticket totals."
    filters={<><Input aria-label="Search events" placeholder="Search event, city, venue, organizer" value={params.search ?? ''} onChange={(e) => patch({ search: e.target.value || undefined })} /><Select aria-label="Event status" value={params.status ?? ''} onChange={(e) => patch({ status: e.target.value || undefined })}><option value="">All statuses</option>{(['DRAFT','PUBLISHED','CANCELLED','COMPLETED'] as EventStatus[]).map((x) => <option key={x} value={x}>{x}</option>)}</Select><Select aria-label="Event category" value={params.category ?? ''} onChange={(e) => patch({ category: (e.target.value || undefined) as EventCategory | undefined })}><option value="">All categories</option>{(['concert','conference','sports','festival','theater','workshop','exhibition','meetup','other'] as EventCategory[]).map((x) => <option key={x} value={x}>{x}</option>)}</Select><Select aria-label="Event sort" value={params.sortBy ?? 'createdAt'} onChange={(e) => patch({ sortBy: e.target.value })}><option value="createdAt">Recently created</option><option value="startsAt">Start date</option><option value="title">Title</option><option value="status">Status</option></Select></>}>
    {query.isPending ? <div className="h-48 animate-pulse rounded-2xl bg-surface-muted" /> : query.isError ? <ErrorState message={query.error.message} onRetry={() => void query.refetch()} /> : query.data?.data.length ? <div className="overflow-hidden rounded-2xl border border-border bg-surface"><Table><TableHeader><TableRow><TableHead>Event</TableHead><TableHead>Organizer</TableHead><TableHead>Status</TableHead><TableHead>Ticket inventory</TableHead><TableHead>Issued</TableHead></TableRow></TableHeader><TableBody>{query.data.data.map((event) => <TableRow key={event.id}><TableCell><p className="font-semibold">{event.title}</p><p className="text-xs text-muted">{event.city} · {event.venue}</p><p className="text-xs text-muted">{new Date(event.startsAt).toLocaleString()}</p></TableCell><TableCell><p>{event.organizer.name}</p><p className="text-xs text-muted">{event.organizer.email}</p></TableCell><TableCell><Badge variant={event.status === 'PUBLISHED' ? 'success' : event.status === 'CANCELLED' ? 'danger' : 'default'}>{event.status}</Badge></TableCell><TableCell>{event.ticketTypes.reduce((sum, type) => sum + type.totalQuantity, 0)} total · {event.ticketTypes.reduce((sum, type) => sum + type.soldQuantity, 0)} sold</TableCell><TableCell>{event._count.issuedTickets}</TableCell></TableRow>)}</TableBody></Table><AdminPagination meta={query.data.meta} onPageChange={(page) => setParams((current) => ({ ...current, page }))} /></div> : <EmptyState title="No events found" description="No events match the current filters." />}
  </AdminPageFrame>;
}
