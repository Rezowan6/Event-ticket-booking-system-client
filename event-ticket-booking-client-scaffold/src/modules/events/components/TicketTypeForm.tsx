'use client';

import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, Save } from 'lucide-react';
import type {
  CreateTicketTypeRequest,
  OrganizerEvent,
  TicketType,
  UpdateTicketTypeRequest,
} from '@/shared/types/domain.types';
import { applyApiFieldErrors } from '@/modules/auth/utils/apply-api-field-errors';
import { FormInput } from '@/shared/forms/FormInput';
import { FormTextarea } from '@/shared/forms/FormTextarea';
import { Button } from '@/shared/components/ui/Button';
import {
  buildTicketTypeFormSchema,
  type TicketTypeFormValues,
  type ValidatedTicketTypeFormValues,
} from '../schemas/ticket-type.schema';
import {
  toCreateTicketTypeRequest,
  toTicketTypeFormValues,
  toUpdateTicketTypeRequest,
} from '../utils/ticket-type-form.utils';

interface TicketTypeFormProps {
  event: OrganizerEvent;
  ticketType?: TicketType;
  currencyLocked: boolean;
  currencyFallback?: string;
  submitting: boolean;
  onSubmit: (payload: CreateTicketTypeRequest | UpdateTicketTypeRequest) => Promise<void>;
}

export function TicketTypeForm({
  event,
  ticketType,
  currencyLocked,
  currencyFallback = '',
  submitting,
  onSubmit,
}: TicketTypeFormProps) {
  const committedQuantity = (ticketType?.reservedQuantity ?? 0) + (ticketType?.soldQuantity ?? 0);
  const schema = useMemo(
    () => buildTicketTypeFormSchema({
      eventStartsAt: event.startsAt,
      timezone: event.timezone,
      committedQuantity,
      editing: Boolean(ticketType),
    }),
    [event.startsAt, event.timezone, committedQuantity, ticketType],
  );
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<TicketTypeFormValues, unknown, ValidatedTicketTypeFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toTicketTypeFormValues(ticketType, event.timezone, currencyFallback),
  });

  useEffect(() => {
    reset(toTicketTypeFormValues(ticketType, event.timezone, currencyFallback));
  }, [ticketType, event.timezone, currencyFallback, reset]);

  const submit = handleSubmit(async (values) => {
    try {
      const payload = ticketType
        ? toUpdateTicketTypeRequest(values, event.timezone)
        : toCreateTicketTypeRequest(values, event.timezone);
      await onSubmit(payload);
    } catch (error) {
      applyApiFieldErrors(error, setError);
    }
  });

  return (
    <form id="ticket-type-form" onSubmit={(formEvent) => void submit(formEvent)} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput<TicketTypeFormValues>
          name="name"
          label="Ticket name"
          register={register}
          error={errors.name?.message}
          required
          placeholder="e.g. General Admission"
        />
        <FormInput<TicketTypeFormValues>
          name="price"
          label="Price (major currency unit)"
          register={register}
          error={errors.price?.message}
          required
          placeholder="e.g. 1500.00"
        />
        <FormInput<TicketTypeFormValues>
          name="currency"
          label="Currency (ISO 4217)"
          register={register}
          error={errors.currency?.message}
          required
          disabled={currencyLocked}
          placeholder="e.g. bdt"
        />
        <FormInput<TicketTypeFormValues>
          name="totalQuantity"
          label="Total capacity"
          type="number"
          register={register}
          error={errors.totalQuantity?.message}
          required
        />
        <FormInput<TicketTypeFormValues>
          name="salesStartAt"
          label="Sales start (event timezone)"
          type="datetime-local"
          register={register}
          error={errors.salesStartAt?.message}
        />
        <FormInput<TicketTypeFormValues>
          name="salesEndAt"
          label="Sales end (event timezone)"
          type="datetime-local"
          register={register}
          error={errors.salesEndAt?.message}
        />
      </div>
      {currencyLocked ? (
        <p className="text-xs text-muted">Currency is locked because all ticket types for one event must use the same currency.</p>
      ) : null}
      <FormTextarea<TicketTypeFormValues>
        name="description"
        label="Description"
        register={register}
        error={errors.description?.message}
        rows={4}
        placeholder="What does this ticket include?"
      />
      {ticketType ? (
        <label className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm">
          <input type="checkbox" className="size-4 accent-brand" {...register('isActive')} />
          <span>
            <span className="block font-medium text-foreground">Ticket type is active</span>
            <span className="mt-0.5 block text-xs text-muted">Inactive ticket types cannot be selected for new bookings.</span>
          </span>
        </label>
      ) : null}
      {ticketType ? (
        <p className="text-xs leading-5 text-muted">
          Existing booking records keep their original ticket name and price snapshots. Updating this form does not rewrite historical purchases.
        </p>
      ) : null}
      <div className="flex justify-end border-t border-border pt-4">
        <Button type="submit" disabled={submitting}>
          {submitting ? <><LoaderCircle size={16} className="animate-spin" /> Saving...</> : <><Save size={16} /> {ticketType ? 'Save ticket changes' : 'Create ticket type'}</>}
        </Button>
      </div>
    </form>
  );
}
