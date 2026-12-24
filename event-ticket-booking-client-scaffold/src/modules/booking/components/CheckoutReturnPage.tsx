'use client';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Clock3, RefreshCw } from 'lucide-react';
import { useBookingDetail } from '../hooks/use-booking-detail';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { APP_ROUTES } from '@/shared/constants/routes';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { formatMinorCurrency } from '@/shared/utils/money';
import type { BookingStatus } from '@/shared/types/domain.types';

interface Props {
  bookingId: string;
  returnType: 'success' | 'cancel';
}
const copy: Record<
  BookingStatus,
  { label: string; tone: 'default' | 'success' | 'warning' | 'danger' | 'info'; message: string }
> = {
  PENDING_PAYMENT: {
    label: 'Awaiting payment confirmation',
    tone: 'warning',
    message:
      'We are checking the booking status with the server. Stripe payment confirmation is processed securely by webhook.',
  },
  CONFIRMED: {
    label: 'Booking confirmed',
    tone: 'success',
    message: 'Your payment was confirmed and your booking is ready.',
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
    message: 'A refund is being processed. Check again for updates.',
  },
  REFUNDED: { label: 'Refunded', tone: 'info', message: 'The payment has been refunded.' },
  PAYMENT_REVIEW: {
    label: 'Payment under review',
    tone: 'warning',
    message:
      'The payment result needs reconciliation. Do not create another booking for this payment.',
  },
};

export function CheckoutReturnPage({ bookingId, returnType }: Props) {
  const user = useAuthStore((state) => state.user);
  const isAuthInitialized = useAuthStore((state) => state.isInitialized);
  const query = useBookingDetail(bookingId, isAuthInitialized && Boolean(user));
  if (!isAuthInitialized) return <PageLoader label="Checking your account..." />;
  if (!user)
    return (
      <ErrorState
        title="Sign in to view this booking"
        message="Booking details are private and require the signed-in attendee account."
      />
    );
  if (query.isPending) return <PageLoader label="Verifying booking status with the server..." />;
  if (query.isError)
    return (
      <ErrorState
        title="Booking status could not be verified"
        message={query.error.message}
        onRetry={() => void query.refetch()}
      />
    );

  const booking = query.data;
  const status = copy[booking.status];
  const pending = booking.status === 'PENDING_PAYMENT';
  const heading =
    booking.status === 'CONFIRMED'
      ? 'You’re all set!'
      : returnType === 'cancel' && pending
        ? 'Checkout was not completed'
        : pending
          ? 'We’re confirming your payment'
          : 'Booking status';

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-12">
      <section className="border-border bg-surface w-full space-y-6 rounded-3xl border p-6 sm:p-9">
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
        <Badge variant={status.tone}>{status.label}</Badge>
        <p className="text-muted text-sm leading-6">{status.message}</p>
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
        {pending ? (
          <p aria-live="polite" className="text-muted flex items-center gap-2 text-xs">
            <RefreshCw size={14} className="animate-spin" /> Checking for a server-confirmed update
            every few seconds.
          </p>
        ) : null}
        {returnType === 'cancel' && pending ? (
          <p className="text-muted text-xs">
            Returning from Stripe does not itself cancel a booking or prove payment failed. The
            server determines the final state using payment and reservation rules.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => void query.refetch()} variant="outline">
            Refresh status
          </Button>
          <Link
            href={APP_ROUTES.attendee.bookings}
            className="bg-brand text-brand-foreground inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold hover:opacity-90"
          >
            My bookings
          </Link>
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
