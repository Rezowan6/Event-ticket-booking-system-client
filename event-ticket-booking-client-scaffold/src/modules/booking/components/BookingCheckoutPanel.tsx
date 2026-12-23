'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock3, LockKeyhole, Ticket } from 'lucide-react';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { useBookingCheckout } from '../hooks/use-booking-checkout';
import { buildCheckoutSelection, createCheckoutIdempotencyKey, getSafeStripeCheckoutUrl } from '../utils/checkout.utils';
import { createBookingSchema, MAX_TICKETS_PER_BOOKING } from '../schemas/checkout.schema';
import {
  getBookingCheckoutErrorMessage,
  isBookingAvailabilityConflict,
  shouldCreateNewCheckoutAttempt,
} from '../utils/booking-error';
import { APP_ROUTES } from '@/shared/constants/routes';
import type { TicketType } from '@/shared/types/domain.types';
import { formatMinorCurrency } from '@/shared/utils/money';
import { QuantityStepper } from '@/shared/components/ui/QuantityStepper';
import { Button } from '@/shared/components/ui/Button';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { EmptyState } from '@/shared/components/feedback/EmptyState';

interface BookingCheckoutPanelProps {
  eventId: string;
  eventStartsAt: string;
  eventTimezone: string;
  tickets: TicketType[];
  isLoading: boolean;
  loadError: unknown;
  onRetryAvailability: () => void;
}

function getSalesWindowLabel(ticket: TicketType, timezone: string): string {
  const formatter = new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone,
  });

  if (ticket.salesStartAt && new Date(ticket.salesStartAt).getTime() > Date.now()) {
    return `Sales open ${formatter.format(new Date(ticket.salesStartAt))}`;
  }
  if (ticket.salesEndAt && new Date(ticket.salesEndAt).getTime() <= Date.now()) {
    return 'Sales have ended';
  }
  if (ticket.availableQuantity <= 0) return 'Sold out';

  const availability = `${ticket.availableQuantity} available`;
  return ticket.salesEndAt
    ? `Sales close ${formatter.format(new Date(ticket.salesEndAt))} · ${availability}`
    : availability;
}

export function BookingCheckoutPanel({
  eventId,
  eventStartsAt,
  eventTimezone,
  tickets,
  isLoading,
  loadError,
  onRetryAvailability,
}: BookingCheckoutPanelProps) {
  const user = useAuthStore((state) => state.user);
  const isAuthInitialized = useAuthStore((state) => state.isInitialized);
  const mutation = useBookingCheckout();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const idempotencyAttempt = useRef<{ signature: string; key: string } | null>(null);

  const selection = useMemo(
    () => buildCheckoutSelection(tickets, quantities),
    [tickets, quantities],
  );
  const selectionSignature = useMemo(
    () => JSON.stringify(selection.items),
    [selection.items],
  );

  useEffect(() => {
    idempotencyAttempt.current = null;
    setCheckoutError(null);
  }, [selectionSignature]);

  useEffect(() => {
    const availableIds = new Set(tickets.map((ticket) => ticket.id));
    setQuantities((current) => {
      const next: Record<string, number> = {};
      for (const ticket of tickets) {
        const quantity = current[ticket.id] ?? 0;
        next[ticket.id] = Math.min(Math.max(0, quantity), ticket.availableQuantity);
      }
      if (Object.keys(current).length === Object.keys(next).length &&
          Object.entries(next).every(([id, value]) => current[id] === value) &&
          Object.keys(current).every((id) => availableIds.has(id))) {
        return current;
      }
      return next;
    });
  }, [tickets]);

  const eventHasStarted = new Date(eventStartsAt).getTime() <= Date.now();
  const isAttendee = user !== null && user.role === 'ATTENDEE' && user.status === 'ACTIVE';
  const isBusy = mutation.isPending;
  const selectedTicketRows = selection.items.map((item) => ({
    item,
    ticket: tickets.find((ticket) => ticket.id === item.ticketTypeId)!,
  }));
  const canCheckout =
    selection.items.length > 0 &&
    selection.totalQuantity <= MAX_TICKETS_PER_BOOKING &&
    selection.isAmountValid &&
    !selection.hasCurrencyMismatch &&
    !eventHasStarted &&
    !isBusy;

  function updateQuantity(ticket: TicketType, nextQuantity: number) {
    setCheckoutError(null);
    setQuantities((current) => {
      const otherQuantity = Object.entries(current)
        .filter(([ticketId]) => ticketId !== ticket.id)
        .reduce((total, [, quantity]) => total + quantity, 0);
      const maxAllowed = Math.max(
        0,
        Math.min(ticket.availableQuantity, MAX_TICKETS_PER_BOOKING - otherQuantity),
      );
      return {
        ...current,
        [ticket.id]: Math.min(Math.max(0, Math.floor(nextQuantity)), maxAllowed),
      };
    });
  }

  async function startCheckout() {
    if (!canCheckout || !isAttendee) return;
    setCheckoutError(null);

    try {
      const payload = { items: selection.items };
      const validatedPayload = createBookingSchema.parse(payload);
      if (
        !idempotencyAttempt.current ||
        idempotencyAttempt.current.signature !== selectionSignature
      ) {
        idempotencyAttempt.current = {
          signature: selectionSignature,
          key: createCheckoutIdempotencyKey(),
        };
      }

      const attempt = idempotencyAttempt.current;
      if (!attempt) throw new Error('Unable to create a secure checkout attempt. Please try again.');

      const result = await mutation.mutateAsync({
        payload: validatedPayload,
        idempotencyKey: attempt.key,
        eventId,
      });
      window.location.assign(getSafeStripeCheckoutUrl(result.checkoutUrl));
    } catch (error) {
      setCheckoutError(getBookingCheckoutErrorMessage(error));
      if (shouldCreateNewCheckoutAttempt(error)) {
        idempotencyAttempt.current = null;
      }
      if (isBookingAvailabilityConflict(error)) {
        await onRetryAvailability();
      }
    }
  }

  const loginHref = `${APP_ROUTES.login}?returnTo=${encodeURIComponent(`${APP_ROUTES.events}/${eventId}`)}`;

  return (
    <aside className="h-fit space-y-5 rounded-2xl border border-border bg-background p-5">
      <div className="flex items-center gap-2">
        <Ticket className="text-brand" size={19} />
        <h2 className="font-semibold text-foreground">Choose your tickets</h2>
      </div>

      {isLoading ? <PageLoader label="Loading ticket availability..." /> : null}
      {loadError ? (
        <div role="alert" className="space-y-3">
          <p className="text-sm text-red-500">{loadError instanceof Error ? loadError.message : 'Ticket availability could not be loaded.'}</p>
          <Button variant="outline" fullWidth onClick={onRetryAvailability}>Retry availability</Button>
        </div>
      ) : null}
      {!isLoading && !loadError && tickets.length === 0 ? (
        <EmptyState title="No tickets on sale" description="The organizer has not made any ticket types available for this event yet." icon={<Ticket size={26} />} />
      ) : null}

      {!isLoading && !loadError && tickets.length > 0 ? (
        <div className="space-y-3">
          {tickets.map((ticket) => {
            const quantity = quantities[ticket.id] ?? 0;
            const otherQuantity = selection.totalQuantity - quantity;
            const maxAllowed = Math.max(0, Math.min(ticket.availableQuantity, MAX_TICKETS_PER_BOOKING - otherQuantity));
            const soldOut = ticket.availableQuantity <= 0;
            return (
              <div key={ticket.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-foreground">{ticket.name}</h3>
                    {ticket.description ? <p className="mt-1 text-xs leading-5 text-muted">{ticket.description}</p> : null}
                    <p className="mt-2 text-xs text-muted">{getSalesWindowLabel(ticket, eventTimezone)}</p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-foreground">{formatMinorCurrency(ticket.priceAmount, ticket.currency)}</p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-muted">Quantity</span>
                  <QuantityStepper
                    value={quantity}
                    min={0}
                    max={maxAllowed}
                    disabled={soldOut || isBusy || eventHasStarted}
                    label={ticket.name}
                    onChange={(value) => updateQuantity(ticket, value)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {selectedTicketRows.length > 0 ? (
        <div className="space-y-3 border-t border-border pt-4">
          <h3 className="text-sm font-semibold text-foreground">Booking summary</h3>
          {selectedTicketRows.map(({ item, ticket }) => (
            <div key={item.ticketTypeId} className="flex justify-between gap-3 text-sm">
              <span className="min-w-0 text-muted">{ticket.name} × {item.quantity}</span>
              <span className="shrink-0 font-medium text-foreground">{formatMinorCurrency(ticket.priceAmount * item.quantity, ticket.currency)}</span>
            </div>
          ))}
          {selection.hasCurrencyMismatch ? (
            <p role="alert" className="text-xs text-red-500">Selected ticket types use different currencies. Select tickets with one currency only.</p>
          ) : null}
          {!selection.isAmountValid ? (
            <p role="alert" className="text-xs text-red-500">The selected booking exceeds the supported amount or quantity limit.</p>
          ) : null}
          <div className="flex items-center justify-between border-t border-border pt-3">
            <span className="font-semibold text-foreground">Estimated total</span>
            <span className="text-lg font-bold text-foreground">
              {selection.hasCurrencyMismatch ? 'Multiple currencies' : selection.currency ? formatMinorCurrency(selection.totalAmount, selection.currency) : '—'}
            </span>
          </div>
          <p className="text-xs leading-5 text-muted">Final price and inventory are recalculated and reserved by the server. This summary is an estimate only.</p>
        </div>
      ) : null}

      {eventHasStarted ? <p className="text-sm text-muted">This event has already started. New bookings are closed.</p> : null}

      {checkoutError ? (
        <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-600">
          <p>{checkoutError}</p>
          <p className="mt-1 text-xs">If the request timed out or the connection failed, retry uses the same idempotency key to avoid creating a duplicate booking.</p>
          <Button className="mt-3" size="sm" variant="outline" onClick={onRetryAvailability}>Refresh availability</Button>
        </div>
      ) : null}

      {!isAuthInitialized ? (
        <Button fullWidth disabled>Checking account...</Button>
      ) : !user ? (
        <Link href={loginHref} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-brand-foreground hover:opacity-90">
          Sign in to book <ArrowRight size={16} />
        </Link>
      ) : !isAttendee ? (
        <p className="rounded-xl border border-border p-3 text-sm text-muted">An active attendee account is required to book tickets. Switch to an active attendee account to continue.</p>
      ) : (
        <Button fullWidth disabled={!canCheckout || isLoading || Boolean(loadError)} onClick={() => void startCheckout()}>
          {isBusy ? 'Creating secure checkout...' : checkoutError ? 'Retry checkout' : 'Continue to secure checkout'}
          {!isBusy ? <ArrowRight size={16} /> : null}
        </Button>
      )}

      <p className="flex items-center justify-center gap-2 text-xs text-muted"><LockKeyhole size={13} /> Secure payment hosted by Stripe</p>
      <p className="flex items-center justify-center gap-2 text-xs text-muted"><Clock3 size={13} /> Ticket reservation is temporary until payment confirmation</p>
    </aside>
  );
}
