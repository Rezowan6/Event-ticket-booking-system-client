import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/services/query/queryClient';
import { queryKeys } from '@/services/query/query-keys';
import { serverApiRequest, ServerApiError } from '@/services/api/server-api';
import type { EventDetail, TicketType } from '@/shared/types/domain.types';
import { EventDetailsPage } from '@/modules/events/components/EventDetailsPage';

interface EventPageProps {
  params: Promise<{ eventId: string }>;
}

async function fetchEvent(eventId: string): Promise<EventDetail> {
  const response = await serverApiRequest<EventDetail>('events/' + encodeURIComponent(eventId), {
    revalidate: 60,
  });
  return response.data;
}
async function fetchTicketTypes(eventId: string): Promise<TicketType[]> {
  const response = await serverApiRequest<TicketType[]>(
    'events/' + encodeURIComponent(eventId) + '/ticket-types',
    { revalidate: 30 },
  );
  return response.data;
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { eventId } = await params;
  try {
    const event = await fetchEvent(eventId);
    return { title: event.title, description: event.description.slice(0, 160) };
  } catch {
    return { title: 'Event details' };
  }
}

export default async function EventPage({ params }: EventPageProps) {
  const { eventId } = await params;
  const queryClient = getQueryClient();

  try {
    const event = await fetchEvent(eventId);
    queryClient.setQueryData(queryKeys.events.detail(eventId), event);
  } catch (error) {
    if (error instanceof ServerApiError && error.status === 404) notFound();
  }

  await queryClient.prefetchQuery({
    queryKey: queryKeys.ticketTypes.byEvent(eventId),
    queryFn: () => fetchTicketTypes(eventId),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <EventDetailsPage eventId={eventId} />
    </HydrationBoundary>
  );
}
