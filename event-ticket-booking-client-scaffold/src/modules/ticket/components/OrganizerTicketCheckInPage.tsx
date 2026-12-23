'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ScanLine, ShieldCheck } from 'lucide-react';
import { useTicketCheckIn } from '../hooks/use-ticket-check-in';
import { APP_ROUTES } from '@/shared/constants/routes';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { ErrorState } from '@/shared/components/feedback/ErrorState';

const TICKET_CODE_PATTERN = /^[a-f0-9]{64}$/;

export function OrganizerTicketCheckInPage({ eventId }: { eventId: string }) {
  const [ticketCode, setTicketCode] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const mutation = useTicketCheckIn(eventId);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedCode = ticketCode.trim().toLowerCase();
    if (!TICKET_CODE_PATTERN.test(normalizedCode)) {
      setValidationError('Scan or paste a valid ticket QR code. The code must contain 64 hexadecimal characters.');
      return;
    }
    setValidationError(null);
    mutation.mutate(normalizedCode, {
      onSuccess: () => setTicketCode(''),
    });
  }

  const result = mutation.data;

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <Link href={APP_ROUTES.organizer.event(eventId)} className="inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"><ArrowLeft size={16} /> Back to event</Link>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Organizer workspace</p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground sm:text-3xl">Ticket check-in</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Scan the attendee’s ticket QR with your device’s QR scanner, or paste the QR payload below. Each ticket can be checked in only once.</p>
      </header>

      <div className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="mb-4 flex items-center gap-3"><span className="rounded-xl bg-brand/10 p-3 text-brand"><ScanLine size={22} /></span><div><h2 className="font-semibold text-foreground">Validate ticket</h2><p className="text-xs text-muted">The server validates event ownership, payment and ticket state.</p></div></div>
        <form className="space-y-4" onSubmit={submit}>
          <label htmlFor="ticket-code" className="block text-sm font-medium text-foreground">Ticket QR payload</label>
          <Input id="ticket-code" value={ticketCode} onChange={(event) => { setTicketCode(event.target.value); setValidationError(null); }} placeholder="Paste the 64-character ticket code" autoComplete="off" spellCheck={false} disabled={mutation.isPending} aria-describedby="ticket-code-help" />
          <p id="ticket-code-help" className="text-xs text-muted">The QR payload is a bearer credential. Do not share it or include it in screenshots/logs.</p>
          {validationError ? <p role="alert" className="text-sm text-red-500">{validationError}</p> : null}
          {mutation.isError ? <ErrorState title="Check-in rejected" message={mutation.error.message || 'The ticket could not be checked in.'} /> : null}
          <Button type="submit" fullWidth disabled={mutation.isPending || !ticketCode.trim()}>{mutation.isPending ? 'Verifying ticket...' : 'Verify and check in'}</Button>
        </form>
      </div>

      {result ? (
        <div role="status" aria-live="polite" className="space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
          <div className="flex items-center gap-3"><CheckCircle2 className="shrink-0 text-emerald-600" size={25} /><div><h2 className="font-semibold text-foreground">Check-in successful</h2><p className="text-xs text-muted">The server has marked this ticket as used.</p></div></div>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-xs text-muted">Attendee</dt><dd className="mt-1 font-semibold text-foreground">{result.owner.name}</dd></div>
            <div><dt className="text-xs text-muted">Ticket type</dt><dd className="mt-1 font-semibold text-foreground">{result.bookingItem.ticketNameSnapshot}</dd></div>
            <div><dt className="text-xs text-muted">Booking reference</dt><dd className="mt-1 font-semibold text-foreground">{result.bookingItem.booking.bookingCode}</dd></div>
            <div><dt className="text-xs text-muted">Checked in at</dt><dd className="mt-1 font-semibold text-foreground">{result.checkedInAt ? new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(result.checkedInAt)) : 'Just now'}</dd></div>
          </dl>
        </div>
      ) : null}

      <p className="flex items-start gap-2 text-xs leading-5 text-muted"><ShieldCheck size={15} className="mt-0.5 shrink-0" /> A successful response is the only confirmation. Already-used, unpaid, cancelled, invalid and out-of-window tickets are rejected by the server.</p>
    </section>
  );
}
