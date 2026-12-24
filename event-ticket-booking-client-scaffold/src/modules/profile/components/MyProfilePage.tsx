'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useAuthStore } from '@/modules/auth/store/auth.store';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { useMyProfile, useUpdateMyProfile } from '../hooks/use-profile-queries';
import { updateProfileSchema, type UpdateProfileValues } from '../schemas/profile.schema';

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return <div className="space-y-1.5"><span className="text-muted block text-sm font-medium">{label}</span><div className="border-border bg-surface-muted/60 text-foreground rounded-xl border px-4 py-3 text-sm">{value}</div></div>;
}

export function MyProfilePage() {
  const currentUser = useAuthStore((state) => state.user);
  const profileQuery = useMyProfile();
  const updateProfile = useUpdateMyProfile();
  const user = profileQuery.data;
  const { register, handleSubmit, reset, formState: { errors, isDirty, isSubmitting } } = useForm<UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { name: currentUser?.name ?? '' },
  });

  useEffect(() => { if (user) reset({ name: user.name }); }, [user, reset]);

  if (profileQuery.isPending) return <PageLoader label="Loading your profile..." />;
  if (profileQuery.isError || !user) return <ErrorState message="We could not load your profile. Please try again." onRetry={() => void profileQuery.refetch()} />;

  const onSubmit = async (values: UpdateProfileValues) => {
    await updateProfile.mutateAsync({ name: values.name.trim() });
  };

  return (
    <section className="space-y-6">
      <div><h1 className="text-2xl font-bold tracking-tight">My profile</h1><p className="text-muted mt-1 text-sm">Manage the personal name shown on your account.</p></div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(16rem,0.8fr)]">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="border-border bg-surface space-y-5 rounded-2xl border p-5 sm:p-6">
          <div><h2 className="font-semibold">Personal information</h2><p className="text-muted mt-1 text-sm">Your email address and account role are managed by the platform.</p></div>
          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="text-foreground block text-sm font-medium">Full name</label>
            <Input id="profile-name" autoComplete="name" maxLength={120} invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'profile-name-error' : undefined} {...register('name')} />
            {errors.name ? <p id="profile-name-error" role="alert" className="text-xs text-red-500">{errors.name.message}</p> : null}
          </div>
          <ReadonlyField label="Email address" value={user.email} />
          <div className="grid gap-4 sm:grid-cols-2"><ReadonlyField label="Account role" value={user.role} /><ReadonlyField label="Account status" value={user.status} /></div>
          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <Button type="submit" disabled={!isDirty || isSubmitting || updateProfile.isPending}>{updateProfile.isPending ? 'Saving...' : 'Save changes'}</Button>
            <Button type="button" variant="outline" disabled={!isDirty || updateProfile.isPending} onClick={() => reset({ name: user.name })}>Discard</Button>
          </div>
        </form>
        <aside className="border-border bg-surface rounded-2xl border p-5 sm:p-6">
          <h2 className="font-semibold">Account security</h2>
          <p className="text-muted mt-2 text-sm leading-6">Your role and account status are read-only here. Only authorized platform administrators can change them.</p>
          <p className="text-muted mt-4 text-sm leading-6">For security, this page does not expose or store authentication tokens.</p>
        </aside>
      </div>
    </section>
  );
}
