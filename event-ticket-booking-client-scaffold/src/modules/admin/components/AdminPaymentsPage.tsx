'use client';
import { useState } from 'react';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/Table';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { Textarea } from '@/shared/components/ui/Textarea';
import { Modal } from '@/shared/components/ui/Modal';
import type { PaymentStatus } from '@/shared/types/domain.types';
import type { AdminListParams } from '../types/admin.types';
import { useAdminPayments, useRequestAdminRefund } from '../hooks/use-admin-queries';
import { AdminPageFrame, AdminPagination } from './AdminPageFrame';
import { formatMinorCurrency } from '@/shared/utils/money';
export function AdminPaymentsPage() {
  const [params, setParams] = useState<AdminListParams>({ page: 1, pageSize: 10 });
  const [refundTarget, setRefundTarget] = useState<{ bookingId: string; bookingCode: string } | null>(null);
  const [reason, setReason] = useState('');
  const query = useAdminPayments(params);
  const refund = useRequestAdminRefund();
  const patch = (value: Partial<AdminListParams>) => setParams((current) => ({ ...current, ...value, page: 1 }));
  const submitRefund = () => { if (refundTarget) refund.mutate({ bookingId: refundTarget.bookingId, reason }, { onSuccess: () => { setRefundTarget(null); setReason(''); } }); };
  return <AdminPageFrame title="Platform payments" description="Filter payment attempts and inspect payment-review bookings. Refund initiation is full-refund only; final REFUNDED status comes from the verified Stripe webhook."
    filters={<><Input aria-label="Search payments" placeholder="Booking code, buyer name or email" value={params.search ?? ''} onChange={(e) => patch({ search: e.target.value || undefined })} /><Select aria-label="Payment status" value={params.status ?? ''} onChange={(e) => patch({ status: e.target.value || undefined })}><option value="">All statuses</option>{(['PENDING','SUCCEEDED','FAILED','EXPIRED','REFUND_PENDING','REFUNDED'] as PaymentStatus[]).map((x) => <option key={x} value={x}>{x}</option>)}</Select><Input aria-label="Currency filter" placeholder="Currency (e.g. usd)" maxLength={3} value={params.currency ?? ''} onChange={(e) => patch({ currency: e.target.value.toLowerCase() || undefined })} /><Input aria-label="Minimum amount in minor units" type="number" min="0" placeholder="Min amount (minor units)" value={params.minAmount ?? ''} onChange={(e) => patch({ minAmount: e.target.value === '' ? undefined : Number(e.target.value) })} /><Input aria-label="Maximum amount in minor units" type="number" min="0" placeholder="Max amount (minor units)" value={params.maxAmount ?? ''} onChange={(e) => patch({ maxAmount: e.target.value === '' ? undefined : Number(e.target.value) })} /><div className="grid grid-cols-2 gap-2"><Input aria-label="From date" type="date" value={(params.from ?? '').slice(0, 10)} onChange={(e) => patch({ from: e.target.value ? e.target.value + 'T00:00:00.000Z' : undefined })} /><Input aria-label="To date" type="date" value={(params.to ?? '').slice(0, 10)} onChange={(e) => patch({ to: e.target.value ? e.target.value + 'T23:59:59.999Z' : undefined })} /></div></>}>
    {query.isPending ? <div className="h-48 animate-pulse rounded-2xl bg-surface-muted" /> : query.isError ? <ErrorState message={query.error.message} onRetry={() => void query.refetch()} /> : query.data?.data.length ? <div className="overflow-hidden rounded-2xl border border-border bg-surface"><Table><TableHeader><TableRow><TableHead>Payment</TableHead><TableHead>Booking / buyer</TableHead><TableHead>Status</TableHead><TableHead>Amount</TableHead><TableHead>Created</TableHead><TableHead>Action</TableHead></TableRow></TableHeader><TableBody>{query.data.data.map((payment) => <TableRow key={payment.id}><TableCell><p className="font-semibold">{payment.provider}</p><p className="text-xs text-muted">{payment.id.slice(0, 8)}</p></TableCell><TableCell><p className="font-semibold">{payment.booking.bookingCode}</p><p className="text-xs text-muted">{payment.booking.buyer.name} · {payment.booking.buyer.email}</p></TableCell><TableCell><Badge variant={payment.status === 'SUCCEEDED' ? 'success' : payment.status === 'FAILED' ? 'danger' : 'default'}>{payment.status}</Badge><p className="mt-1 text-xs text-muted">Booking: {payment.booking.status}</p></TableCell><TableCell className="whitespace-nowrap">{formatMinorCurrency(payment.amount, payment.currency)}</TableCell><TableCell className="whitespace-nowrap">{new Date(payment.createdAt).toLocaleString()}</TableCell><TableCell>{payment.booking.status === 'PAYMENT_REVIEW' && payment.status === 'SUCCEEDED' ? <Button size="sm" variant="danger" onClick={() => setRefundTarget({ bookingId: payment.booking.id, bookingCode: payment.booking.bookingCode })}>Request refund</Button> : '—'}</TableCell></TableRow>)}</TableBody></Table><AdminPagination meta={query.data.meta} onPageChange={(page) => setParams((current) => ({ ...current, page }))} /></div> : <EmptyState title="No payments found" description="No payment attempts match the current filters." />}
    <Modal open={Boolean(refundTarget)} onClose={() => setRefundTarget(null)} title="Request full refund" description={refundTarget ? 'Booking ' + refundTarget.bookingCode : undefined} footer={<><Button variant="outline" onClick={() => setRefundTarget(null)}>Cancel</Button><Button variant="danger" disabled={reason.trim().length < 10 || refund.isPending} onClick={submitRefund}>Submit refund request</Button></>}>
      <label className="mb-2 block text-sm font-medium" htmlFor="admin-refund-reason">Reason (10–500 characters)</label><Textarea id="admin-refund-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={4} maxLength={500} placeholder="Explain why this payment should be refunded." />
    </Modal>
  </AdminPageFrame>;
}
