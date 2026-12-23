'use client';
import { useState } from 'react';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/Table';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import { Modal } from '@/shared/components/ui/Modal';
import type { UserRole, UserStatus } from '@/shared/types/domain.types';
import type { AdminListParams } from '../types/admin.types';
import { useAdminUsers, useUpdateAdminUserRole, useUpdateAdminUserStatus } from '../hooks/use-admin-queries';
import { AdminPageFrame, AdminPagination } from './AdminPageFrame';
export function AdminUsersPage() {
  const currentUserId = useAuthStore((state) => state.user?.id);
  const [params, setParams] = useState<AdminListParams>({ page: 1, pageSize: 10 });
  const [target, setTarget] = useState<{ id: string; name: string; role: UserRole; status: UserStatus; action: 'role' | 'status' } | null>(null);
  const [nextRole, setNextRole] = useState<UserRole>('ATTENDEE');
  const [nextStatus, setNextStatus] = useState<UserStatus>('ACTIVE');
  const query = useAdminUsers(params);
  const roleMutation = useUpdateAdminUserRole();
  const statusMutation = useUpdateAdminUserStatus();
  const patch = (value: Partial<AdminListParams>) => setParams((current) => ({ ...current, ...value, page: 1 }));
  const confirm = () => {
    if (!target) return;
    const onSuccess = () => setTarget(null);
    if (target.action === 'role') roleMutation.mutate({ userId: target.id, payload: { role: nextRole } }, { onSuccess });
    else statusMutation.mutate({ userId: target.id, payload: { status: nextStatus } }, { onSuccess });
  };
  return <AdminPageFrame title="User management" description="Search accounts, review access roles, and block or restore accounts. The server enforces admin permissions and last-admin protection."
    filters={<><Input aria-label="Search users" placeholder="Search name or email" value={params.search ?? ''} onChange={(e) => patch({ search: e.target.value || undefined })} /><Select aria-label="Filter role" value={params.role ?? ''} onChange={(e) => patch({ role: (e.target.value || undefined) as UserRole | undefined })}><option value="">All roles</option><option value="ATTENDEE">Attendee</option><option value="ORGANIZER">Organizer</option><option value="ADMIN">Admin</option></Select><Select aria-label="Filter status" value={params.status ?? ''} onChange={(e) => patch({ status: (e.target.value || undefined) as UserStatus | undefined })}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="BLOCKED">Blocked</option></Select><Select aria-label="Sort users" value={params.sortBy ?? 'createdAt'} onChange={(e) => patch({ sortBy: e.target.value })}><option value="createdAt">Newest</option><option value="name">Name</option><option value="email">Email</option><option value="role">Role</option><option value="status">Status</option></Select></>}>
    {query.isPending ? <div className="h-48 animate-pulse rounded-2xl bg-surface-muted" /> : query.isError ? <ErrorState message={query.error.message} onRetry={() => void query.refetch()} /> : query.data?.data.length ? <div className="overflow-hidden rounded-2xl border border-border bg-surface"><Table><TableHeader><TableRow><TableHead>User</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Joined</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader><TableBody>{query.data.data.map((user) => <TableRow key={user.id}><TableCell><p className="font-semibold">{user.name}</p><p className="text-xs text-muted">{user.email}</p></TableCell><TableCell><Badge>{user.role}</Badge></TableCell><TableCell><Badge variant={user.status === 'ACTIVE' ? 'success' : 'danger'}>{user.status}</Badge></TableCell><TableCell className="whitespace-nowrap">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</TableCell><TableCell><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={user.id === currentUserId} onClick={() => { setTarget({ id: user.id, name: user.name, role: user.role, status: user.status, action: 'role' }); setNextRole(user.role); }}>Role</Button><Button size="sm" variant={user.status === 'ACTIVE' ? 'danger' : 'secondary'} disabled={user.id === currentUserId} onClick={() => { setTarget({ id: user.id, name: user.name, role: user.role, status: user.status, action: 'status' }); setNextStatus(user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE'); }}>{user.status === 'ACTIVE' ? 'Block' : 'Unblock'}</Button></div></TableCell></TableRow>)}</TableBody></Table><AdminPagination meta={query.data.meta} onPageChange={(page) => setParams((current) => ({ ...current, page }))} /></div> : <EmptyState title="No users found" description="Try changing the search or filters." />}
    <Modal open={Boolean(target)} onClose={() => setTarget(null)} title={target?.action === 'role' ? 'Change user role' : 'Change account status'} description={target ? 'Confirm the change for ' + target.name + '.' : undefined} footer={<><Button variant="outline" onClick={() => setTarget(null)}>Cancel</Button><Button variant={target?.action === 'status' && nextStatus === 'BLOCKED' ? 'danger' : 'primary'} disabled={roleMutation.isPending || statusMutation.isPending} onClick={confirm}>Confirm change</Button></>}>
      {target?.action === 'role' ? <Select value={nextRole} onChange={(e) => setNextRole(e.target.value as UserRole)}><option value="ATTENDEE">Attendee</option><option value="ORGANIZER">Organizer</option><option value="ADMIN">Admin</option></Select> : <p className="text-sm">Set this account to <strong>{nextStatus}</strong>. Blocking revokes active refresh sessions. The server prevents blocking the last active Admin.</p>}
    </Modal>
  </AdminPageFrame>;
}
