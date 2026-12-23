import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getQueryClient } from '@/services/query/queryClient';
import { queryKeys } from '@/services/query/query-keys';
import { serverApiRequest } from '@/services/api/server-api';
import type { PaginatedResult } from '@/shared/types/api.types';
import type { EventListParams, EventSummary } from '@/shared/types/domain.types';
import { EventDiscoveryPage } from '@/modules/events/components/EventDiscoveryPage';
import {
  parseEventSearchParams,
  toEventApiParams,
} from '@/modules/events/utils/event-search-params';

type SearchParams = Record<string, string | string[] | undefined>;

async function fetchEvents(params: EventListParams): Promise<PaginatedResult<EventSummary>> {
  const response = await serverApiRequest<EventSummary[]>('events', {
    searchParams: toEventApiParams(params),
    revalidate: 60,
  });
  if (!response.meta) throw new Error('The events API returned an invalid pagination response.');
  return { data: response.data, meta: response.meta };
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = parseEventSearchParams(await searchParams);
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery({
    queryKey: queryKeys.events.list(params),
    queryFn: () => fetchEvents(params),
  });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <EventDiscoveryPage />
    </HydrationBoundary>
  );
}
