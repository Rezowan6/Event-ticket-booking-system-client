import type { Metadata } from 'next';
import { CheckoutReturnPage } from '@/modules/booking/components/CheckoutReturnPage';

export const metadata: Metadata = { title: 'Checkout not completed' };
interface Props {
  searchParams: Promise<{ bookingId?: string | string[] }>;
}

export default async function CheckoutCancelPage({ searchParams }: Props) {
  const params = await searchParams;
  const bookingId = typeof params.bookingId === 'string' ? params.bookingId : '';
  if (!bookingId)
    return (
      <main className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="text-xl font-semibold">Booking reference missing</h1>
        <p className="text-muted mt-2 text-sm">
          Open your bookings page to check the latest status.
        </p>
      </main>
    );
  return <CheckoutReturnPage bookingId={bookingId} returnType="cancel" />;
}
