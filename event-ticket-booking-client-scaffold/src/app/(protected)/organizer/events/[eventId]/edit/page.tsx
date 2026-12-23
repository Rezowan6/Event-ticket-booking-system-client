import { OrganizerEventEditPage } from '@/modules/events/components/OrganizerEventEditPage';

export default async function OrganizerEventEditRoute({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <OrganizerEventEditPage eventId={eventId} />;
}
