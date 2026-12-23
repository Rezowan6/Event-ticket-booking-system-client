import { OrganizerTicketCheckInPage } from '@/modules/ticket/components/OrganizerTicketCheckInPage';
export default async function OrganizerTicketCheckInRoute({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <OrganizerTicketCheckInPage eventId={eventId} />;
}
