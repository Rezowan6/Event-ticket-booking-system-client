'use client';

import type { FieldValues, Path, UseFormRegister } from 'react-hook-form';
import { Textarea } from '@/shared/components/ui/Textarea';

interface FormTextareaProps<T extends FieldValues> {
  name: Path<T>;
  label: string;
  register: UseFormRegister<T>;
  error?: string;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  disabled?: boolean;
}

export function FormTextarea<T extends FieldValues>({
  name,
  label,
  register,
  error,
  placeholder,
  required,
  rows = 5,
  disabled,
}: FormTextareaProps<T>) {
  const errorId = `${String(name)}-error`;

  return (
    <div className="space-y-2">
      <label htmlFor={String(name)} className="text-foreground block text-sm font-medium">
        {label}
        {required ? <span className="ml-1 text-red-500">*</span> : null}
      </label>
      <Textarea
        id={String(name)}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
        invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...register(name)}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-red-500">
          {error}
        </p>
      ) : null}
    </div>
  );
}
