import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkInEventTicket } from '@/modules/ticket/api/ticket.api';
import { apiRequest } from '@/services/api/api-client';
import { API_ENDPOINTS } from '@/shared/constants/api-endpoints';

vi.mock('@/services/api/api-client', () => ({ apiRequest: vi.fn() }));
const mockedApiRequest = vi.mocked(apiRequest);

describe('organizer ticket check-in API', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset();
    mockedApiRequest.mockResolvedValue({
      success: true,
      message: 'Ticket checked in successfully',
      data: {
        id: 'ticket-1',
        status: 'USED',
        checkedInAt: '2026-12-23T10:00:00.000Z',
        event: { id: 'event-1', title: 'Test Event', startsAt: '2026-12-23T09:00:00.000Z', endsAt: '2026-12-23T14:00:00.000Z' },
        owner: { id: 'attendee-1', name: 'Attendee' },
        bookingItem: { ticketNameSnapshot: 'General', booking: { bookingCode: 'BOOK-1' } },
      },
    } as never);
  });

  it('posts the scanned bearer code to the event check-in endpoint', async () => {
    await checkInEventTicket('event-1', 'a'.repeat(64));
    expect(mockedApiRequest).toHaveBeenCalledWith({
      method: 'POST',
      url: API_ENDPOINTS.tickets.checkIn('event-1'),
      data: { ticketCode: 'a'.repeat(64) },
    });
  });
});
