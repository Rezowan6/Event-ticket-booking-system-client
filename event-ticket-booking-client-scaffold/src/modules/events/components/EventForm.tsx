'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoaderCircle, Save } from 'lucide-react';
import { EVENT_CATEGORIES } from '../config/event-categories';
import { eventFormSchema, type EventFormValues } from '../schemas/event.schema';
import { getBrowserTimezone, toEventFormValues, toEventRequest } from '../utils/event-form.utils';
import type { OrganizerEvent } from '@/shared/types/domain.types';
import { applyApiFieldErrors } from '@/modules/auth/utils/apply-api-field-errors';
import { FormInput } from '@/shared/forms/FormInput';
import { FormSelect } from '@/shared/forms/FormSelect';
import { FormTextarea } from '@/shared/forms/FormTextarea';
import { Button } from '@/shared/components/ui/Button';

interface EventFormProps {
  event?: OrganizerEvent;
  submitting: boolean;
  onSubmit: (payload: ReturnType<typeof toEventRequest>) => Promise<void>;
}

export function EventForm({ event, submitting, onSubmit }: EventFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: toEventFormValues(event),
  });

  useEffect(() => {
    reset(toEventFormValues(event));
    if (!event?.timezone) setValue('timezone', getBrowserTimezone());
  }, [event, reset, setValue]);

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(toEventRequest(values));
    } catch (error) {
      applyApiFieldErrors(error, setError);
    }
  });

  return (
    <form onSubmit={(eventSubmit) => void submit(eventSubmit)} className="space-y-7">
      <div className="grid gap-5 md:grid-cols-2">
        <FormInput<EventFormValues>
          name="title"
          label="Event title"
          register={register}
          error={errors.title?.message}
          required
          placeholder="e.g. Dhaka Tech Summit"
        />
        <FormSelect<EventFormValues>
          name="category"
          label="Category"
          register={register}
          error={errors.category?.message}
          required
          options={EVENT_CATEGORIES.map(({ label, value }) => ({ label, value }))}
        />
        <FormInput<EventFormValues>
          name="venue"
          label="Venue"
          register={register}
          error={errors.venue?.message}
          required
          placeholder="Venue name"
        />
        <FormInput<EventFormValues>
          name="city"
          label="City"
          register={register}
          error={errors.city?.message}
          required
          placeholder="City"
        />
        <FormInput<EventFormValues>
          name="startsAt"
          label="Starts at"
          register={register}
          error={errors.startsAt?.message}
          required
          type="datetime-local"
        />
        <FormInput<EventFormValues>
          name="endsAt"
          label="Ends at"
          register={register}
          error={errors.endsAt?.message}
          required
          type="datetime-local"
        />
        <FormInput<EventFormValues>
          name="timezone"
          label="Event timezone (IANA)"
          register={register}
          error={errors.timezone?.message}
          required
          placeholder="Asia/Dhaka"
        />
        <FormInput<EventFormValues>
          name="imageUrl"
          label="Cover image URL"
          register={register}
          error={errors.imageUrl?.message}
          placeholder="https://example.com/event.jpg"
        />
      </div>
      <FormTextarea<EventFormValues>
        name="description"
        label="Description"
        register={register}
        error={errors.description?.message}
        required
        rows={7}
        placeholder="Describe the event, audience and what attendees can expect."
      />
      <div className="border-border flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
        <Button type="submit" disabled={submitting} className="min-w-40">
          {submitting ? (
            <>
              <LoaderCircle size={16} className="animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Save size={16} /> {event ? 'Save changes' : 'Create draft event'}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
