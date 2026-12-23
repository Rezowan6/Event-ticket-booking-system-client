'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock3, LockKeyhole, Ticket } from 'lucide-react';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { useBookingCheckout } from '../hooks/use-booking-checkout';
import {
  buildCheckoutSelection,
  createCheckoutIdempotencyKey,
  getSafeStripeCheckoutUrl,
} from '../utils/checkout.utils';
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

function getSalesWindowLabel(ticket: TicketType, timezone: string, now: number): string {
  const formatter = new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: timezone,
  });

  if (ticket.salesStartAt && new Date(ticket.salesStartAt).getTime() > now) {
    return `Sales open ${formatter.format(new Date(ticket.salesStartAt))}`;
  }
  if (ticket.salesEndAt && new Date(ticket.salesEndAt).getTime() <= now) {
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
  const [currentTime, setCurrentTime] = useState(0);
  const idempotencyAttempt = useRef<{ signature: string; key: string } | null>(null);

  useEffect(() => {
    const updateCurrentTime = () => setCurrentTime(Date.now());
    const initialUpdateId = window.setTimeout(updateCurrentTime, 0);
    const intervalId = window.setInterval(updateCurrentTime, 30_000);
    return () => {
      window.clearTimeout(initialUpdateId);
      window.clearInterval(intervalId);
    };
  }, []);

  const selection = useMemo(
    () => buildCheckoutSelection(tickets, quantities),
    [tickets, quantities],
  );
  const selectionSignature = useMemo(() => JSON.stringify(selection.items), [selection.items]);

  const eventHasStarted = currentTime > 0 && new Date(eventStartsAt).getTime() <= currentTime;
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
    idempotencyAttempt.current = null;
    setQuantities((current) => {
      const otherQuantity = buildCheckoutSelection(tickets, {
        ...current,
        [ticket.id]: 0,
      }).totalQuantity;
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
      if (!attempt)
        throw new Error('Unable to create a secure checkout attempt. Please try again.');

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
    <aside className="border-border bg-background h-fit space-y-5 rounded-2xl border p-5">
      <div className="flex items-center gap-2">
        <Ticket className="text-brand" size={19} />
        <h2 className="text-foreground font-semibold">Choose your tickets</h2>
      </div>

      {isLoading ? <PageLoader label="Loading ticket availability..." /> : null}
      {loadError ? (
        <div role="alert" className="space-y-3">
          <p className="text-sm text-red-500">
            {loadError instanceof Error
              ? loadError.message
              : 'Ticket availability could not be loaded.'}
          </p>
          <Button variant="outline" fullWidth onClick={onRetryAvailability}>
            Retry availability
          </Button>
        </div>
      ) : null}
      {!isLoading && !loadError && tickets.length === 0 ? (
        <EmptyState
          title="No tickets on sale"
          description="The organizer has not made any ticket types available for this event yet."
          icon={<Ticket size={26} />}
        />
      ) : null}

      {!isLoading && !loadError && tickets.length > 0 ? (
        <div className="space-y-3">
          {tickets.map((ticket) => {
            const quantity = quantities[ticket.id] ?? 0;
            const otherQuantity = buildCheckoutSelection(tickets, {
              ...quantities,
              [ticket.id]: 0,
            }).totalQuantity;
            const maxAllowed = Math.max(
              0,
              Math.min(ticket.availableQuantity, MAX_TICKETS_PER_BOOKING - otherQuantity),
            );
            const soldOut = ticket.availableQuantity <= 0;
            return (
              <div key={ticket.id} className="border-border bg-surface rounded-xl border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-foreground font-semibold">{ticket.name}</h3>
                    {ticket.description ? (
                      <p className="text-muted mt-1 text-xs leading-5">{ticket.description}</p>
                    ) : null}
                    <p className="text-muted mt-2 text-xs">
                      {getSalesWindowLabel(ticket, eventTimezone, currentTime)}
                    </p>
                  </div>
                  <p className="text-foreground shrink-0 text-sm font-bold">
                    {formatMinorCurrency(ticket.priceAmount, ticket.currency)}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-muted text-xs font-medium">Quantity</span>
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
        <div className="border-border space-y-3 border-t pt-4">
          <h3 className="text-foreground text-sm font-semibold">Booking summary</h3>
          {selectedTicketRows.map(({ item, ticket }) => (
            <div key={item.ticketTypeId} className="flex justify-between gap-3 text-sm">
              <span className="text-muted min-w-0">
                {ticket.name} × {item.quantity}
              </span>
              <span className="text-foreground shrink-0 font-medium">
                {formatMinorCurrency(ticket.priceAmount * item.quantity, ticket.currency)}
              </span>
            </div>
          ))}
          {selection.hasCurrencyMismatch ? (
            <p role="alert" className="text-xs text-red-500">
              Selected ticket types use different currencies. Select tickets with one currency only.
            </p>
          ) : null}
          {!selection.isAmountValid ? (
            <p role="alert" className="text-xs text-red-500">
              The selected booking exceeds the supported amount or quantity limit.
            </p>
          ) : null}
          <div className="border-border flex items-center justify-between border-t pt-3">
            <span className="text-foreground font-semibold">Estimated total</span>
            <span className="text-foreground text-lg font-bold">
              {selection.hasCurrencyMismatch
                ? 'Multiple currencies'
                : selection.currency
                  ? formatMinorCurrency(selection.totalAmount, selection.currency)
                  : '—'}
            </span>
          </div>
          <p className="text-muted text-xs leading-5">
            Final price and inventory are recalculated and reserved by the server. This summary is
            an estimate only.
          </p>
        </div>
      ) : null}

      {eventHasStarted ? (
        <p className="text-muted text-sm">
          This event has already started. New bookings are closed.
        </p>
      ) : null}

      {checkoutError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-600"
        >
          <p>{checkoutError}</p>
          <p className="mt-1 text-xs">
            For ambiguous network or timeout failures, retry uses the same idempotency key to avoid
            creating a duplicate booking.
          </p>
          <Button className="mt-3" size="sm" variant="outline" onClick={onRetryAvailability}>
            Refresh availability
          </Button>
        </div>
      ) : null}

      {!isAuthInitialized ? (
        <Button fullWidth disabled>
          Checking account...
        </Button>
      ) : !user ? (
        <Link
          href={loginHref}
          className="bg-brand text-brand-foreground inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold hover:opacity-90"
        >
          Sign in to book <ArrowRight size={16} />
        </Link>
      ) : !isAttendee ? (
        <p className="border-border text-muted rounded-xl border p-3 text-sm">
          An active attendee account is required to book tickets. Switch to an active attendee
          account to continue.
        </p>
      ) : (
        <Button
          fullWidth
          disabled={!canCheckout || isLoading || Boolean(loadError)}
          onClick={() => void startCheckout()}
        >
          {isBusy
            ? 'Creating secure checkout...'
            : checkoutError
              ? 'Retry checkout'
              : 'Continue to secure checkout'}
          {!isBusy ? <ArrowRight size={16} /> : null}
        </Button>
      )}

      <p className="text-muted flex items-center justify-center gap-2 text-xs">
        <LockKeyhole size={13} /> Secure payment hosted by Stripe
      </p>
      <p className="text-muted flex items-center justify-center gap-2 text-xs">
        <Clock3 size={13} /> Ticket reservation is temporary until payment confirmation
      </p>
    </aside>
  );
}
