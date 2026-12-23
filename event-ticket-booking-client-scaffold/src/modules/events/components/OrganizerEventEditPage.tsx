'use client';

import { useRouter } from 'next/navigation';
import { useOrganizerEvent, useUpdateOrganizerEvent } from '../hooks/use-organizer-events';
import { EventForm } from './EventForm';
import { getOrganizerEventErrorMessage } from '../utils/event-api-error';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { Button } from '@/shared/components/ui/Button';
import { APP_ROUTES } from '@/shared/constants/routes';

export function OrganizerEventEditPage({ eventId }: { eventId: string }) {
  const router = useRouter();
  const query = useOrganizerEvent(eventId);
  const update = useUpdateOrganizerEvent(eventId);
  if (query.isPending) return <PageLoader label="Loading event for editing..." />;
  if (query.isError) return <ErrorState title="Unable to load event" message={getOrganizerEventErrorMessage(query.error)} onRetry={() => void query.refetch()} />;
  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Organizer workspace</p><h1 className="mt-2 text-2xl font-semibold text-foreground">Edit event</h1><p className="mt-1 text-sm text-muted">Update event information. Publication status is managed separately.</p></div><Button variant="outline" onClick={() => router.push(APP_ROUTES.organizer.event(eventId))}>Cancel</Button></div>
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-7"><EventForm event={query.data} submitting={update.isPending} onSubmit={async (payload) => { await update.mutateAsync(payload); router.replace(APP_ROUTES.organizer.event(eventId)); }} /></div>
    </section>
  );
}
