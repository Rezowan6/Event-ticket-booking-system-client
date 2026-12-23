import Link from 'next/link';
import { APP_ROUTES } from '@/shared/constants/routes';

export default function BookingsPage() {
  return (
    <section className="border-border bg-surface rounded-2xl border p-6">
      <h1 className="text-xl font-semibold">My bookings</h1>
      <p className="text-muted mt-2 text-sm">
        Booking history will be available when the booking history module is implemented.
      </p>
      <Link
        className="text-brand mt-4 inline-flex text-sm font-semibold hover:underline"
        href={APP_ROUTES.events}
      >
        Explore events
      </Link>
    </section>
  );
}
