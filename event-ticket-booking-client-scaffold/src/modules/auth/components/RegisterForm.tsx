'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { registerSchema, type RegisterFormValues } from '@/modules/auth/schemas/auth.schema';
import { applyApiFieldErrors } from '@/modules/auth/utils/apply-api-field-errors';
import { FormInput } from '@/shared/forms/FormInput';
import { Input } from '@/shared/components/ui/Input';
import { Button } from '@/shared/components/ui/Button';
import { APP_ROUTES } from '@/shared/constants/routes';

export function RegisterForm() {
  const router = useRouter();
  const { register: registerAccount } = useAuthActions();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await registerAccount.mutateAsync(values);

      // Server registration does not create an authenticated session.
      router.replace(APP_ROUTES.login);
    } catch (error) {
      applyApiFieldErrors(error, setError);
    }
  };

  const pending = isSubmitting || registerAccount.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <FormInput<RegisterFormValues>
        name="name"
        label="Full name"
        placeholder="Your full name"
        autoComplete="name"
        required
        register={register}
        error={errors.name?.message}
      />

      <FormInput<RegisterFormValues>
        name="email"
        label="Email address"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        required
        register={register}
        error={errors.email?.message}
      />

      <div className="space-y-2">
        <label htmlFor="password" className="text-foreground block text-sm font-medium">
          Password
        </label>

        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
            className="pr-20"
            {...register('password')}
          />

          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="text-muted hover:text-foreground absolute inset-y-0 right-3 text-xs font-semibold"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>

        {errors.password ? (
          <p id="password-error" role="alert" className="text-xs text-red-500">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      <Button type="submit" fullWidth disabled={pending}>
        {pending ? 'Creating account...' : 'Create account'}
      </Button>

      <p className="text-muted text-center text-sm">
        Already have an account?{' '}
        <Link href={APP_ROUTES.login} className="text-brand font-semibold hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
