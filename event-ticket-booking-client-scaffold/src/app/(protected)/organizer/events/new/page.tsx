'use client';

import { useRouter } from 'next/navigation';
import { EventForm } from '@/modules/events/components/EventForm';
import { useCreateOrganizerEvent } from '@/modules/events/hooks/use-organizer-events';
import { APP_ROUTES } from '@/shared/constants/routes';

export default function CreateEventPage() {
  const router = useRouter();
  const create = useCreateOrganizerEvent();
  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Organizer workspace</p><h1 className="mt-2 text-2xl font-semibold text-foreground">Create an event</h1><p className="mt-1 text-sm text-muted">New events are saved as drafts. Publish them after reviewing the details.</p></div>
      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-7"><EventForm submitting={create.isPending} onSubmit={async (payload) => { const event = await create.mutateAsync(payload); router.replace(APP_ROUTES.organizer.event(event.id)); }} /></div>
    </section>
  );
}
