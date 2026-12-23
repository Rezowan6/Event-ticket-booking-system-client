import { Suspense } from 'react';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { OrganizerEventsPage } from '@/modules/events/components/OrganizerEventsPage';

export default function OrganizerEventsRoute() {
  return <Suspense fallback={<PageLoader label="Loading your events..." />}><OrganizerEventsPage /></Suspense>;
}
