'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CalendarDays, MapPin, Pencil, Send, Ban, Trash2, ScanLine } from 'lucide-react';
import {
  useCancelOrganizerEvent,
  useDeleteOrganizerEvent,
  useOrganizerEvent,
  usePublishOrganizerEvent,
} from '../hooks/use-organizer-events';
import { getOrganizerEventErrorMessage } from '../utils/event-api-error';
import type { EventStatus } from '@/shared/types/domain.types';
import { APP_ROUTES } from '@/shared/constants/routes';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Modal } from '@/shared/components/ui/Modal';
import { TicketTypeManagement } from './TicketTypeManagement';

function statusVariant(status: EventStatus): 'warning' | 'success' | 'danger' | 'default' {
  if (status === 'DRAFT') return 'warning';
  if (status === 'PUBLISHED') return 'success';
  if (status === 'CANCELLED') return 'danger';
  return 'default';
}

export function OrganizerEventDetailPage({ eventId }: { eventId: string }) {
  const router = useRouter();
  const query = useOrganizerEvent(eventId);
  const publish = usePublishOrganizerEvent(eventId);
  const cancel = useCancelOrganizerEvent(eventId);
  const remove = useDeleteOrganizerEvent();
  const [confirmation, setConfirmation] = useState<'publish' | 'cancel' | 'delete' | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (query.isPending) return <PageLoader label="Loading event..." />;
  if (query.isError)
    return (
      <ErrorState
        title="Unable to load event"
        message={getOrganizerEventErrorMessage(query.error)}
        onRetry={() => void query.refetch()}
      />
    );

  const event = query.data;
  const busy = publish.isPending || cancel.isPending || remove.isPending;

  async function confirmAction() {
    if (!confirmation) return;
    setActionError(null);
    try {
      if (confirmation === 'publish') await publish.mutateAsync();
      if (confirmation === 'cancel') await cancel.mutateAsync();
      if (confirmation === 'delete') {
        await remove.mutateAsync(eventId);
        router.replace(APP_ROUTES.organizer.events);
        return;
      }
      setConfirmation(null);
    } catch (error) {
      setActionError(getOrganizerEventErrorMessage(error));
    }
  }

  const startLabel = new Intl.DateTimeFormat('en', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: event.timezone,
  }).format(new Date(event.startsAt));
  const endLabel = new Intl.DateTimeFormat('en', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: event.timezone,
  }).format(new Date(event.endsAt));

  return (
    <section className="space-y-6">
      <Link
        href={APP_ROUTES.organizer.events}
        className="text-brand inline-flex items-center gap-2 text-sm font-semibold hover:underline"
      >
        <ArrowLeft size={16} /> My events
      </Link>
      <div className="border-border bg-surface overflow-hidden rounded-3xl border">
        <div
          className="from-brand/25 via-accent/15 to-surface-muted flex min-h-52 items-end bg-gradient-to-br bg-cover bg-center p-6 sm:min-h-72 sm:p-9"
          style={
            event.imageUrl
              ? {
                  backgroundImage:
                    'linear-gradient(180deg, rgb(0 0 0 / 0.08), rgb(0 0 0 / 0.62)), url(' +
                    JSON.stringify(event.imageUrl) +
                    ')',
                }
              : undefined
          }
        >
          <div className="max-w-3xl">
            <Badge variant={statusVariant(event.status)}>{event.status}</Badge>
            <h1 className="mt-3 text-3xl font-semibold text-white drop-shadow sm:text-4xl">
              {event.title}
            </h1>
            <p className="mt-2 text-sm text-white/85">
              {event.venue}, {event.city}
            </p>
          </div>
        </div>
        <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="space-y-6">
            <div className="text-muted flex flex-wrap gap-4 text-sm">
              <span className="flex items-center gap-2">
                <CalendarDays size={16} />
                {startLabel}
              </span>
              <span className="flex items-center gap-2">
                <MapPin size={16} />
                {event.timezone}
              </span>
            </div>
            <div>
              <h2 className="text-foreground font-semibold">About this event</h2>
              <p className="text-muted mt-3 text-sm leading-7 whitespace-pre-line">
                {event.description}
              </p>
            </div>
            <div className="border-border bg-background grid gap-3 rounded-2xl border p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-muted text-xs">Starts</p>
                <p className="mt-1 font-medium">{startLabel}</p>
              </div>
              <div>
                <p className="text-muted text-xs">Ends</p>
                <p className="mt-1 font-medium">{endLabel}</p>
              </div>
              <div>
                <p className="text-muted text-xs">Category</p>
                <p className="mt-1 font-medium capitalize">{event.category}</p>
              </div>
              <div>
                <p className="text-muted text-xs">Public URL slug</p>
                <p className="mt-1 font-medium break-all">{event.slug}</p>
              </div>
            </div>
          </div>
          <aside className="border-border bg-background h-fit space-y-3 rounded-2xl border p-4">
            {event.status === 'PUBLISHED' ? (
              <Button
                fullWidth
                variant="outline"
                onClick={() => router.push(APP_ROUTES.organizer.eventCheckIn(event.id))}
              >
                <ScanLine size={16} /> Ticket check-in
              </Button>
            ) : null}
            <Button
              fullWidth
              variant="outline"
              onClick={() => router.push(APP_ROUTES.organizer.editEvent(event.id))}
            >
              <Pencil size={16} /> Edit event
            </Button>
            {event.status === 'DRAFT' ? (
              <Button fullWidth onClick={() => setConfirmation('publish')}>
                <Send size={16} /> Publish event
              </Button>
            ) : null}
            {event.status === 'PUBLISHED' ? (
              <Button fullWidth variant="danger" onClick={() => setConfirmation('cancel')}>
                <Ban size={16} /> Cancel event
              </Button>
            ) : null}
            {event.status === 'DRAFT' ? (
              <Button
                fullWidth
                variant="ghost"
                className="text-red-600"
                onClick={() => setConfirmation('delete')}
              >
                <Trash2 size={16} /> Delete draft
              </Button>
            ) : null}
            <p className="text-muted text-xs leading-5">
              Publishing and cancellation are server-controlled state transitions. Delete is offered
              for drafts only; the API still verifies historical dependencies and ownership.
            </p>
          </aside>
        </div>
      </div>

      <TicketTypeManagement event={event} />

      <Modal
        open={confirmation !== null}
        onClose={() => {
          if (!busy) {
            setConfirmation(null);
            setActionError(null);
          }
        }}
        title={
          confirmation === 'publish'
            ? 'Publish this event?'
            : confirmation === 'cancel'
              ? 'Cancel this event?'
              : 'Delete this draft?'
        }
        description={
          confirmation === 'publish'
            ? 'The event will become visible in public event discovery.'
            : confirmation === 'cancel'
              ? 'Attendees will no longer be able to book this event. The server checks whether cancellation is allowed.'
              : 'This permanently requests deletion. The server will reject deletion if historical dependencies exist.'
        }
        footer={
          <>
            <Button variant="outline" disabled={busy} onClick={() => setConfirmation(null)}>
              Keep event
            </Button>
            <Button
              variant={
                confirmation === 'cancel' || confirmation === 'delete' ? 'danger' : 'primary'
              }
              disabled={busy}
              onClick={() => void confirmAction()}
            >
              {busy ? 'Processing...' : 'Confirm'}
            </Button>
          </>
        }
      >
        {actionError ? (
          <p role="alert" className="text-sm text-red-500">
            {actionError}
          </p>
        ) : (
          <p className="text-muted text-sm">
            This action will be processed by the server. A conflict response will leave the current
            event unchanged.
          </p>
        )}
      </Modal>
    </section>
  );
}
