'use client';

import Link from 'next/link';

import { useQuery } from '@tanstack/react-query';

import { AlertCircle, CheckCircle2, Clock3, RefreshCw } from 'lucide-react';

import { useBookingDetail } from '../hooks/use-booking-detail';

import { getCheckoutReturn } from '../api/booking.api';

import { useAuthStore } from '@/modules/auth/store/auth.store';

import { queryKeys } from '@/services/query/query-keys';

import { APP_ROUTES } from '@/shared/constants/routes';

import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { ErrorState } from '@/shared/components/feedback/ErrorState';

import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';

import { formatMinorCurrency } from '@/shared/utils/money';

import type { BookingStatus } from '@/shared/types/domain.types';

interface Props {
  bookingId: string;
  sessionId?: string;
  returnType: 'success' | 'cancel';
}

const FINAL_STATUSES = new Set<BookingStatus>([
  'CONFIRMED',
  'EXPIRED',
  'CANCELLED',
  'COMPLETED',
  'REFUNDED',
  'PAYMENT_REVIEW',
]);

const copy: Record<
  BookingStatus,
  {
    label: string;
    tone: 'default' | 'success' | 'warning' | 'danger' | 'info';
    message: string;
  }
> = {
  PENDING_PAYMENT: {
    label: 'Awaiting payment confirmation',
    tone: 'warning',
    message: 'We are checking your payment with Stripe. Please do not create another booking.',
  },

  CONFIRMED: {
    label: 'Booking confirmed',
    tone: 'success',
    message: 'Your payment was verified successfully. Your booking is confirmed.',
  },

  EXPIRED: {
    label: 'Reservation expired',
    tone: 'danger',
    message: 'The payment window expired before the booking was confirmed.',
  },

  CANCELLED: {
    label: 'Booking cancelled',
    tone: 'default',
    message: 'This booking was cancelled and its reserved inventory was released.',
  },

  COMPLETED: {
    label: 'Event completed',
    tone: 'success',
    message: 'This booking has been completed.',
  },

  REFUND_PENDING: {
    label: 'Refund processing',
    tone: 'warning',
    message: 'A refund is being processed.',
  },

  REFUNDED: {
    label: 'Refunded',
    tone: 'info',
    message: 'Your payment has been refunded.',
  },

  PAYMENT_REVIEW: {
    label: 'Payment under review',
    tone: 'warning',
    message: 'Your payment requires manual verification. Please contact support.',
  },
};

export function CheckoutReturnPage({ bookingId, sessionId, returnType }: Props) {
  const user = useAuthStore((state) => state.user);

  const isAuthInitialized = useAuthStore((state) => state.isInitialized);

  /**
   * Successful Stripe return:
   * Uses the public, server-verified checkout session.
   * No authenticated user is required.
   */
  const isPublicCheckoutReturn = returnType === 'success' && Boolean(sessionId);

  const publicQuery = useQuery({
    queryKey: queryKeys.bookings.checkoutReturn(bookingId, sessionId ?? ''),

    queryFn: () => {
      if (!sessionId) {
        throw new Error('Stripe Checkout Session ID is missing.');
      }

      return getCheckoutReturn(bookingId, sessionId);
    },

    enabled: isPublicCheckoutReturn,

    staleTime: 0,

    // Poll only while the booking is awaiting confirmation.
    refetchInterval: (query) => {
      const status = query.state.data?.status;

      if (status && FINAL_STATUSES.has(status)) {
        return false;
      }

      return 5000;
    },

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: true,
  });

  /**
   * Cancel return or legacy route:
   * Continues using the existing private booking endpoint.
   */
  const privateQuery = useBookingDetail(
    bookingId,
    !isPublicCheckoutReturn && isAuthInitialized && Boolean(user),
  );

  const isPending = isPublicCheckoutReturn ? publicQuery.isPending : privateQuery.isPending;

  const isError = isPublicCheckoutReturn ? publicQuery.isError : privateQuery.isError;

  const error = isPublicCheckoutReturn ? publicQuery.error : privateQuery.error;

  const booking = isPublicCheckoutReturn ? publicQuery.data : privateQuery.data;

  const retry = () => {
    if (isPublicCheckoutReturn) {
      void publicQuery.refetch();
    } else {
      void privateQuery.refetch();
    }
  };

  // Public checkout verification does not depend on login.
  // Private booking pages retain their existing auth behavior.
  if (!isPublicCheckoutReturn && !isAuthInitialized) {
    return <PageLoader label="Checking your account..." />;
  }

  if (!isPublicCheckoutReturn && !user) {
    return (
      <ErrorState
        title="Sign in to view this booking"
        message="Sign in to view your private booking details."
      />
    );
  }

  if (isPending) {
    return <PageLoader label="Verifying booking status with Stripe..." />;
  }

  if (isError || !booking) {
    return (
      <ErrorState
        title="Booking status could not be verified"
        message={error?.message ?? 'The booking result is temporarily unavailable.'}
        onRetry={retry}
      />
    );
  }

  const status = copy[booking.status];

  const pending = booking.status === 'PENDING_PAYMENT';

  const heading =
    booking.status === 'CONFIRMED'
      ? 'You’re all set!'
      : pending
        ? 'We’re confirming your payment'
        : 'Booking status';

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-12">
      <section className="border-border bg-surface w-full space-y-6 rounded-3xl border p-6 sm:p-9">
        {/* Booking result heading */}
        <div className="flex items-center gap-3">
          {booking.status === 'CONFIRMED' ? (
            <CheckCircle2 className="text-emerald-500" size={30} />
          ) : pending || booking.status === 'PAYMENT_REVIEW' ? (
            <Clock3 className="text-amber-500" size={30} />
          ) : (
            <AlertCircle className="text-muted" size={30} />
          )}

          <div>
            <h1 className="text-foreground text-2xl font-bold">{heading}</h1>

            <p className="text-muted mt-1 text-sm">Booking {booking.bookingCode}</p>
          </div>
        </div>

        {/* Status */}
        <Badge variant={status.tone}>{status.label}</Badge>

        <p className="text-muted text-sm leading-6">{status.message}</p>

        {/* Booking summary */}
        <div className="border-border rounded-2xl border p-4">
          <div className="flex justify-between gap-4 text-sm">
            <span className="text-muted">Booking total</span>

            <strong className="text-foreground">
              {formatMinorCurrency(booking.totalAmount, booking.currency)}
            </strong>
          </div>

          <div className="mt-2 flex justify-between gap-4 text-sm">
            <span className="text-muted">Reference</span>

            <strong className="text-foreground">{booking.bookingCode}</strong>
          </div>
        </div>

        {/* Pending payment */}
        {pending ? (
          <p aria-live="polite" className="text-muted flex items-center gap-2 text-xs">
            <RefreshCw size={14} className="animate-spin" />
            Checking for a server-confirmed payment update.
          </p>
        ) : null}

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <Button onClick={retry} variant="outline">
            Refresh status
          </Button>

          {user ? (
            <Link
              href={APP_ROUTES.attendee.bookings}
              className="bg-brand text-brand-foreground inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold hover:opacity-90"
            >
              My bookings
            </Link>
          ) : (
            <Link
              href={APP_ROUTES.login}
              className="bg-brand text-brand-foreground inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold hover:opacity-90"
            >
              Sign in to manage booking
            </Link>
          )}

          <Link
            href={APP_ROUTES.events}
            className="border-border text-foreground hover:bg-surface-muted inline-flex items-center justify-center rounded-xl border px-4 py-2.5 text-sm font-semibold"
          >
            Browse events
          </Link>
        </div>
      </section>
    </main>
  );
}
