import type { FieldValues, Path, UseFormRegister } from 'react-hook-form';
import { Input } from '@/shared/components/ui/Input';

interface FormInputProps<T extends FieldValues> {
  name: Path<T>;
  label: string;
  register: UseFormRegister<T>;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}

export function FormInput<T extends FieldValues>({
  name,
  label,
  register,
  error,
  type = 'text',
  placeholder,
  autoComplete,
  required,
  disabled,
  readOnly,
}: FormInputProps<T>) {
  const errorId = `${String(name)}-error`;

  return (
    <div className="space-y-2">
      <label htmlFor={String(name)} className="text-foreground block text-sm font-medium">
        {label}
        {required ? <span className="ml-1 text-red-500">*</span> : null}
      </label>
      <Input
        id={String(name)}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        readOnly={readOnly}
        className={readOnly ? 'cursor-not-allowed bg-surface-muted' : undefined}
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
