import type { EventCategory } from '@/shared/types/domain.types';

export const EVENT_CATEGORIES: readonly { value: EventCategory; label: string }[] = [
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'festival', label: 'Festival' },
  { value: 'theater', label: 'Theater' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'exhibition', label: 'Exhibition' },
  { value: 'meetup', label: 'Meetup' },
  { value: 'other', label: 'Other' },
];
