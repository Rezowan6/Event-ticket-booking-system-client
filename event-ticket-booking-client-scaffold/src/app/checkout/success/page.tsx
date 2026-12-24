import type { Metadata } from 'next';

import { CheckoutReturnPage } from '@/modules/booking/components/CheckoutReturnPage';

export const metadata: Metadata = {
  title: 'Checkout result',
};

interface Props {
  searchParams: Promise<{
    bookingId?: string | string[];
    session_id?: string | string[];
  }>;
}

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const params = await searchParams;

  const bookingId = typeof params.bookingId === 'string' ? params.bookingId : '';

  const sessionId = typeof params.session_id === 'string' ? params.session_id : '';

  if (!bookingId || !sessionId) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="text-xl font-semibold">Checkout reference missing</h1>

        <p className="text-muted mt-2 text-sm">
          We could not find the Stripe checkout reference. Open your bookings page to verify the
          result.
        </p>
      </main>
    );
  }

  return <CheckoutReturnPage bookingId={bookingId} sessionId={sessionId} returnType="success" />;
}
