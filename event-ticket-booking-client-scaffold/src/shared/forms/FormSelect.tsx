import type { FieldValues, Path, UseFormRegister } from 'react-hook-form';
import { Select } from '@/shared/components/ui/Select';

interface FormSelectOption {
  label: string;
  value: string;
}

interface FormSelectProps<T extends FieldValues> {
  name: Path<T>;
  label: string;
  register: UseFormRegister<T>;
  options: FormSelectOption[];
  error?: string;
  placeholder?: string;
  required?: boolean;
}

export function FormSelect<T extends FieldValues>({
  name,
  label,
  register,
  options,
  error,
  placeholder = 'Select an option',
  required,
}: FormSelectProps<T>) {
  const errorId = `${String(name)}-error`;

  return (
    <div className="space-y-2">
      <label htmlFor={String(name)} className="text-foreground block text-sm font-medium">
        {label}
        {required ? <span className="ml-1 text-red-500">*</span> : null}
      </label>

      <Select
        id={String(name)}
        invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...register(name)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-red-500">
          {error}
        </p>
      ) : null}
    </div>
  );
}
