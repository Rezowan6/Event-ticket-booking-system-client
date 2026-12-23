'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { GoogleLoginButton } from '@/modules/auth/components/GoogleLoginButton';
import { loginSchema, type LoginFormValues } from '@/modules/auth/schemas/auth.schema';
import { applyApiFieldErrors } from '@/modules/auth/utils/apply-api-field-errors';
import { getSafeReturnTo } from '@/modules/auth/utils/safe-return-to';
import { FormInput } from '@/shared/forms/FormInput';
import { Input } from '@/shared/components/ui/Input';
import { Button } from '@/shared/components/ui/Button';
import { APP_ROUTES } from '@/shared/constants/routes';

export function LoginForm() {
  const router = useRouter();
  const { login } = useAuthActions();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login.mutateAsync(values);

      const returnTo = new URLSearchParams(window.location.search).get('returnTo');

      router.replace(getSafeReturnTo(returnTo));
    } catch (error) {
      applyApiFieldErrors(error, setError);
    }
  };

  const pending = isSubmitting || login.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <FormInput<LoginFormValues>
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
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-foreground block text-sm font-medium">
            Password
          </label>
        </div>

        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            autoComplete="current-password"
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
        {pending ? 'Signing in...' : 'Sign in'}
      </Button>

      <div className="relative flex items-center py-1" aria-hidden="true">
        <div className="border-border flex-1 border-t" />
        <span className="text-muted px-3 text-xs font-medium">OR</span>
        <div className="border-border flex-1 border-t" />
      </div>

      <GoogleLoginButton />

      <p className="text-muted text-center text-sm">
        Don&apos;t have an account?{' '}
        <Link href={APP_ROUTES.register} className="text-brand font-semibold hover:underline">
          Create account
        </Link>
      </p>
    </form>
  );
}
