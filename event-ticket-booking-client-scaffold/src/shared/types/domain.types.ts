export type UserRole = 'ATTENDEE' | 'ORGANIZER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'BLOCKED';
export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED';
export type EventCategory =
  | 'concert'
  | 'conference'
  | 'sports'
  | 'festival'
  | 'theater'
  | 'workshop'
  | 'exhibition'
  | 'meetup'
  | 'other';
export type BookingStatus =
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'REFUND_PENDING'
  | 'REFUNDED'
  | 'PAYMENT_REVIEW';

export interface CheckoutReturnData {
  bookingId: string;
  bookingCode: string;
  status: BookingStatus;
  totalAmount: number;
  currency: string;
  paymentStatus: PaymentStatus;
}
export type PaymentStatus =
  'PENDING' | 'SUCCEEDED' | 'FAILED' | 'EXPIRED' | 'REFUND_PENDING' | 'REFUNDED';
export type TicketStatus = 'ACTIVE' | 'USED' | 'CANCELLED';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: string;
  updatedAt?: string;
}
export interface AuthSessionData {
  accessToken: string;
}
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}
export interface LoginRequest {
  email: string;
  password: string;
}
export interface GoogleLoginRequest {
  idToken: string;
}
export interface LogoutResponse {
  loggedOut: true;
}

export interface EventSummary {
  id: string;
  title: string;
  slug: string;
  category: EventCategory;
  description: string;
  venue: string;
  city: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
  imageUrl: string | null;
  createdAt?: string;
  updatedAt?: string;
}
export interface EventDetail extends EventSummary {
  organizer?: { id: string; name: string };
}
export interface OrganizerEvent extends EventDetail {
  status: EventStatus;
}
export interface OrganizerEventListParams {
  status?: EventStatus;
  page?: number;
  pageSize?: number;
}
export interface EventListParams {
  search?: string;
  city?: string;
  category?: EventCategory;
  from?: string;
  to?: string;
  availableOnly?: boolean;
  sortBy?: 'startsAt' | 'createdAt' | 'title';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}
export interface CreateEventRequest {
  title: string;
  category: EventCategory;
  description: string;
  venue: string;
  city: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
  imageUrl?: string;
}
export type UpdateEventRequest = Partial<CreateEventRequest>;

export interface TicketType {
  id: string;
  eventId: string;
  name: string;
  description: string | null;
  priceAmount: number;
  currency: string;
  totalQuantity: number;
  availableQuantity: number;
  reservedQuantity: number;
  soldQuantity: number;
  salesStartAt: string | null;
  salesEndAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface CreateTicketTypeRequest {
  name: string;
  description?: string;
  priceAmount: number;
  currency: string;
  totalQuantity: number;
  salesStartAt?: string;
  salesEndAt?: string;
}
export interface UpdateTicketTypeRequest {
  name?: string;
  description?: string | null;
  priceAmount?: number;
  currency?: string;
  totalQuantity?: number;
  salesStartAt?: string | null;
  salesEndAt?: string | null;
  isActive?: boolean;
}
export interface CreateBookingItemRequest {
  ticketTypeId: string;
  quantity: number;
}
export interface CreateBookingRequest {
  items: CreateBookingItemRequest[];
}
export interface BookingPayment {
  id: string;
  provider: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}
export interface BookingItem {
  id: string;
  ticketTypeId: string;
  ticketNameSnapshot: string;
  eventTitleSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
  lineTotal: number;
  ticketType: {
    event: {
      id: string;
      title: string;
      slug: string;
      city: string;
      venue: string;
      startsAt: string;
    };
  };
}
export interface CreateBookingResponse {
  bookingId: string;
  bookingCode: string;
  status: BookingStatus;
  holdExpiresAt: string;
  checkoutUrl: string;
  totalAmount: number;
  currency: string;
  items: BookingItem[];
  payments: BookingPayment[];
}
export interface BookingDetail extends BookingSummary {
  holdExpiresAt: string | null;
  items: BookingItem[];
  payments: BookingPayment[];
}
export interface BookingSummary {
  id: string;
  bookingCode: string;
  status: BookingStatus;
  totalAmount: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}
