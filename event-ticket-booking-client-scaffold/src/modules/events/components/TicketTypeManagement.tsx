'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Ticket } from 'lucide-react';
import type {
  CreateTicketTypeRequest,
  OrganizerEvent,
  TicketType,
  UpdateTicketTypeRequest,
} from '@/shared/types/domain.types';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Modal } from '@/shared/components/ui/Modal';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/Table';
import { formatMinorCurrency } from '@/shared/utils/money';
import {
  useCreateTicketType,
  useDeleteTicketType,
  useOrganizerTicketTypes,
  useUpdateTicketType,
} from '../hooks/use-ticket-types';
import { getTicketTypeErrorMessage } from '../utils/ticket-type-api-error';
import { TicketTypeForm } from './TicketTypeForm';

interface TicketTypeManagementProps {
  event: OrganizerEvent;
}

type DialogState = { mode: 'create' } | { mode: 'edit'; ticketType: TicketType } | null;

function formatSalesWindow(ticketType: TicketType, timezone: string): string {
  if (!ticketType.salesStartAt && !ticketType.salesEndAt) return 'Always (subject to event status)';
  const formatter = new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone,
  });
  const start = ticketType.salesStartAt ? formatter.format(new Date(ticketType.salesStartAt)) : 'No start limit';
  const end = ticketType.salesEndAt ? formatter.format(new Date(ticketType.salesEndAt)) : 'No end limit';
  return `${start} — ${end}`;
}

export function TicketTypeManagement({ event }: TicketTypeManagementProps) {
  const query = useOrganizerTicketTypes(event.id);
  const create = useCreateTicketType(event.id);
  const update = useUpdateTicketType(event.id);
  const remove = useDeleteTicketType(event.id);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [deleteTarget, setDeleteTarget] = useState<TicketType | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const ticketTypes = query.data ?? [];
  const isBusy = create.isPending || update.isPending || remove.isPending;
  const eventLocked = event.status === 'CANCELLED' || event.status === 'COMPLETED';
  const currentTicket = dialog?.mode === 'edit' ? dialog.ticketType : undefined;
  const currencyFallback = ticketTypes[0]?.currency ?? '';
  const currencyLocked = dialog?.mode === 'create'
    ? ticketTypes.length > 0
    : dialog?.mode === 'edit'
      ? ticketTypes.length > 1
      : false;

  async function saveTicketType(payload: CreateTicketTypeRequest | UpdateTicketTypeRequest) {
    if (!dialog) return;
    if (dialog.mode === 'create') {
      await create.mutateAsync(payload as CreateTicketTypeRequest);
    } else {
      await update.mutateAsync({
        ticketTypeId: dialog.ticketType.id,
        payload: payload as UpdateTicketTypeRequest,
      });
    }
    setDialog(null);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setActionError(null);
    try {
      await remove.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      setActionError(getTicketTypeErrorMessage(error));
    }
  }

  return (
    <section className="space-y-5 rounded-3xl border border-border bg-surface p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Ticket types</h2>
          <p className="mt-1 text-sm text-muted">Manage ticket pricing, capacity and sales windows for this event.</p>
        </div>
        <Button disabled={eventLocked} onClick={() => setDialog({ mode: 'create' })}>
          <Plus size={16} /> Add ticket type
        </Button>
      </div>

      {eventLocked ? (
        <p className="rounded-xl border border-border bg-background px-4 py-3 text-sm text-muted">
          Ticket types cannot be changed because this event is {event.status.toLowerCase()}.
        </p>
      ) : null}

      {query.isPending ? <PageLoader label="Loading ticket types..." /> : null}
      {query.isError ? (
        <ErrorState
          title="Unable to load ticket types"
          message={getTicketTypeErrorMessage(query.error)}
          onRetry={() => void query.refetch()}
        />
      ) : null}
      {query.isSuccess && ticketTypes.length === 0 ? (
        <EmptyState
          icon={<Ticket size={30} />}
          title="No ticket types yet"
          description="Add the first ticket type. Prices and inventory will be verified and managed by the server."
          action={<Button disabled={eventLocked} onClick={() => setDialog({ mode: 'create' })}><Plus size={16} /> Add ticket type</Button>}
        />
      ) : null}
      {query.isSuccess && ticketTypes.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ticket</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Available</TableHead>
              <TableHead>Reserved</TableHead>
              <TableHead>Sold</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Sales window</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ticketTypes.map((ticketType) => (
              <TableRow key={ticketType.id}>
                <TableCell>
                  <div className="min-w-36">
                    <p className="font-semibold text-foreground">{ticketType.name}</p>
                    {ticketType.description ? <p className="mt-1 line-clamp-2 max-w-56 text-xs text-muted">{ticketType.description}</p> : null}
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap font-medium">{formatMinorCurrency(ticketType.priceAmount, ticketType.currency)}</TableCell>
                <TableCell className="tabular-nums">{ticketType.totalQuantity}</TableCell>
                <TableCell className="tabular-nums">{ticketType.availableQuantity}</TableCell>
                <TableCell className="tabular-nums">{ticketType.reservedQuantity}</TableCell>
                <TableCell className="tabular-nums">{ticketType.soldQuantity}</TableCell>
                <TableCell><Badge variant={ticketType.isActive ? 'success' : 'default'}>{ticketType.isActive ? 'Active' : 'Inactive'}</Badge></TableCell>
                <TableCell><span className="min-w-48 text-xs text-muted">{formatSalesWindow(ticketType, event.timezone)}</span></TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button size="sm" variant="outline" disabled={eventLocked} onClick={() => setDialog({ mode: 'edit', ticketType })} aria-label={`Edit ${ticketType.name}`}>
                      <Pencil size={14} />
                    </Button>
                    <Button size="sm" variant="ghost" className="text-red-600" disabled={eventLocked} onClick={() => setDeleteTarget(ticketType)} aria-label={`Delete ${ticketType.name}`}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : null}

      <Modal
        open={dialog !== null}
        onClose={() => { if (!isBusy) setDialog(null); }}
        title={dialog?.mode === 'edit' ? `Edit ${currentTicket?.name ?? 'ticket type'}` : 'Create ticket type'}
        description="Price is entered in the selected currency's major unit. Inventory counters are read-only and maintained by the server."
        footer={<Button variant="outline" disabled={isBusy} onClick={() => setDialog(null)}>Close</Button>}
      >
        {dialog ? (
          <TicketTypeForm
            key={dialog.mode === 'edit' ? dialog.ticketType.id : 'new-ticket-type'}
            event={event}
            ticketType={currentTicket}
            currencyLocked={currencyLocked}
            currencyFallback={currencyFallback}
            submitting={create.isPending || update.isPending}
            onSubmit={saveTicketType}
          />
        ) : null}
      </Modal>

      <Modal
        open={deleteTarget !== null}
        onClose={() => { if (!remove.isPending) { setDeleteTarget(null); setActionError(null); } }}
        title="Remove this ticket type?"
        description="The server permanently deletes ticket types without booking history. If bookings or committed inventory exist, it deactivates the ticket type instead."
        footer={
          <>
            <Button variant="outline" disabled={remove.isPending} onClick={() => { setDeleteTarget(null); setActionError(null); }}>Keep ticket</Button>
            <Button variant="danger" disabled={remove.isPending} onClick={() => void confirmDelete()}>
              {remove.isPending ? 'Processing...' : 'Confirm remove'}
            </Button>
          </>
        }
      >
        {actionError ? <p role="alert" className="text-sm text-red-500">{actionError}</p> : (
          <p className="text-sm text-muted">
            {deleteTarget ? `You are removing “${deleteTarget.name}”. Historical booking snapshots remain unchanged.` : ''}
          </p>
        )}
      </Modal>
    </section>
  );
}
