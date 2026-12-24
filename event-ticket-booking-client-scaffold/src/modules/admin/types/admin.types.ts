import type { BookingStatus, EventCategory, EventStatus, PaymentStatus, PublicUser, UserRole, UserStatus } from '@/shared/types/domain.types';
import type { PaginationParams } from '@/shared/types/api.types';

export interface AdminListParams extends PaginationParams {
  search?: string;
  status?: string;
  role?: UserRole;
  category?: EventCategory;
  currency?: string;
  minAmount?: number;
  maxAmount?: number;
  from?: string;
  to?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
export type AdminUser = PublicUser;
export interface AdminEvent {
  id: string; title: string; slug: string; category: EventCategory; venue: string; city: string;
  startsAt: string; endsAt: string; timezone: string; status: EventStatus; imageUrl: string | null;
  createdAt: string; updatedAt: string;
  organizer: { id: string; name: string; email: string };
  ticketTypes: Array<{ id: string; name: string; currency: string; priceAmount: number; totalQuantity: number; availableQuantity: number; reservedQuantity: number; soldQuantity: number; isActive: boolean }>;
  _count: { issuedTickets: number };
}
export interface AdminBooking {
  id: string; bookingCode: string; status: BookingStatus; totalAmount: number; currency: string;
  holdExpiresAt: string | null; paymentReviewReason: string | null; paymentReviewAt: string | null;
  createdAt: string; updatedAt: string;
  buyer: { id: string; name: string; email: string };
  items: Array<{ id: string; ticketNameSnapshot: string; eventTitleSnapshot: string; unitPriceSnapshot: number; quantity: number; lineTotal: number; ticketType: { event: { id: string; title: string; startsAt: string; status: EventStatus } } }>;
  payments: Array<{ id: string; provider: string; status: PaymentStatus; amount: number; currency: string; createdAt: string; updatedAt: string }>;
}
export interface AdminPayment {
  id: string; provider: string; status: PaymentStatus; amount: number; currency: string; createdAt: string; updatedAt: string;
  booking: { id: string; bookingCode: string; status: BookingStatus; paymentReviewReason: string | null; paymentReviewAt: string | null;
    buyer: { id: string; name: string; email: string };
    items: Array<{ ticketNameSnapshot: string; quantity: number; lineTotal: number; ticketType: { event: { id: string; title: string; startsAt: string } } }>;
  };
}
export interface AdminDashboard {
  role: 'ADMIN';
  users: { total: number; active: number; blocked: number; byRole: Record<string, number> };
  eventStatuses: Record<string, number>;
  bookingStatuses: Record<string, number>;
  paymentSummaryByStatusAndCurrency: Array<{ status: PaymentStatus; currency: string; amount: number; count: number }>;
  paymentTotalsByCurrency: Array<{ currency: string; grossCapturedAmount: number; refundedAmount: number; refundPendingAmount: number; netCapturedAmount: number }>;
  recentPayments: Array<{ id: string; status: PaymentStatus; amount: number; currency: string; createdAt: string; booking: { id: string; bookingCode: string; status: BookingStatus; buyer: { id: string; name: string; email: string } } }>;
  recentActions: Array<{ id: string; action: string; entityType: string; entityId: string; createdAt: string; actor: { id: string; name: string } | null }>;
}
export interface AdminRefundResult { bookingId: string; bookingStatus: 'REFUND_PENDING'; paymentStatus: 'REFUND_PENDING' }
export interface UpdateAdminUserRole { role: UserRole }
export interface UpdateAdminUserStatus { status: UserStatus }
