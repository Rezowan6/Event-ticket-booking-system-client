'use client';
import { useState } from 'react';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/Table';
import { Badge } from '@/shared/components/ui/Badge';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import type { BookingStatus } from '@/shared/types/domain.types';
import type { AdminListParams } from '../types/admin.types';
import { useAdminBookings } from '../hooks/use-admin-queries';
import { AdminPageFrame, AdminPagination } from './AdminPageFrame';
import { formatMinorCurrency } from '@/shared/utils/money';
export function AdminBookingsPage() {
  const [params, setParams] = useState<AdminListParams>({ page: 1, pageSize: 10 });
  const query = useAdminBookings(params);
  const patch = (value: Partial<AdminListParams>) => setParams((current) => ({ ...current, ...value, page: 1 }));
  return <AdminPageFrame title="Platform bookings" description="Review booking state, buyer, event snapshots and payment attempts. Monetary values remain separated by currency."
    filters={<><Input aria-label="Search bookings" placeholder="Booking code, buyer, event" value={params.search ?? ''} onChange={(e) => patch({ search: e.target.value || undefined })} /><Select aria-label="Booking status" value={params.status ?? ''} onChange={(e) => patch({ status: e.target.value || undefined })}><option value="">All statuses</option>{(['PENDING_PAYMENT','CONFIRMED','EXPIRED','CANCELLED','COMPLETED','REFUND_PENDING','REFUNDED','PAYMENT_REVIEW'] as BookingStatus[]).map((x) => <option key={x} value={x}>{x}</option>)}</Select><Input aria-label="Currency filter" placeholder="Currency (e.g. usd)" maxLength={3} value={params.currency ?? ''} onChange={(e) => patch({ currency: e.target.value.toLowerCase() || undefined })} /><Select aria-label="Booking sort" value={params.sortBy ?? 'createdAt'} onChange={(e) => patch({ sortBy: e.target.value })}><option value="createdAt">Newest</option><option value="updatedAt">Recently updated</option><option value="totalAmount">Amount</option><option value="status">Status</option></Select></>}>
    {query.isPending ? <div className="h-48 animate-pulse rounded-2xl bg-surface-muted" /> : query.isError ? <ErrorState message={query.error.message} onRetry={() => void query.refetch()} /> : query.data?.data.length ? <div className="overflow-hidden rounded-2xl border border-border bg-surface"><Table><TableHeader><TableRow><TableHead>Booking</TableHead><TableHead>Buyer</TableHead><TableHead>Event</TableHead><TableHead>Status</TableHead><TableHead>Amount</TableHead><TableHead>Payments</TableHead></TableRow></TableHeader><TableBody>{query.data.data.map((booking) => <TableRow key={booking.id}><TableCell><p className="font-semibold">{booking.bookingCode}</p><p className="text-xs text-muted">{new Date(booking.createdAt).toLocaleString()}</p></TableCell><TableCell><p>{booking.buyer.name}</p><p className="text-xs text-muted">{booking.buyer.email}</p></TableCell><TableCell>{booking.items.map((item) => <p key={item.id} className="text-sm">{item.eventTitleSnapshot} · {item.quantity}× {item.ticketNameSnapshot}</p>)}</TableCell><TableCell><Badge variant={booking.status === 'CONFIRMED' ? 'success' : booking.status === 'PAYMENT_REVIEW' ? 'warning' : 'default'}>{booking.status}</Badge></TableCell><TableCell className="whitespace-nowrap">{formatMinorCurrency(booking.totalAmount, booking.currency)}</TableCell><TableCell>{booking.payments.map((payment) => <p key={payment.id} className="text-xs">{payment.status} · {formatMinorCurrency(payment.amount, payment.currency)}</p>)}</TableCell></TableRow>)}</TableBody></Table><AdminPagination meta={query.data.meta} onPageChange={(page) => setParams((current) => ({ ...current, page }))} /></div> : <EmptyState title="No bookings found" description="No bookings match the current filters." />}
  </AdminPageFrame>;
}
