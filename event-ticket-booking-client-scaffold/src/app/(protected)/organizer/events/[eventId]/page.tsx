import { OrganizerEventDetailPage } from '@/modules/events/components/OrganizerEventDetailPage';

export default async function OrganizerEventDetailRoute({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <OrganizerEventDetailPage eventId={eventId} />;
}
