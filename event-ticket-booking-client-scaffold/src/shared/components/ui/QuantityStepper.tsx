import { Minus, Plus } from 'lucide-react';
import { Button } from './Button';

interface QuantityStepperProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

export function QuantityStepper({
  value,
  min = 0,
  max,
  onChange,
  label,
  disabled = false,
  size = 'md',
}: QuantityStepperProps) {
  const safeMax = Math.max(min, max);
  const safeValue = Math.min(Math.max(value, min), safeMax);
  const buttonSize = size === 'sm' ? 'sm' : 'md';

  return (
    <div className="inline-flex items-center gap-2" aria-label={label}>
      <Button
        type="button"
        size={buttonSize}
        variant="outline"
        aria-label={`Decrease ${label}`}
        disabled={disabled || safeValue <= min}
        onClick={() => onChange(Math.max(min, safeValue - 1))}
      >
        <Minus size={14} />
      </Button>
      <output aria-live="polite" aria-label={`${label} quantity`} className="min-w-7 text-center text-sm font-semibold tabular-nums text-foreground">
        {safeValue}
      </output>
      <Button
        type="button"
        size={buttonSize}
        variant="outline"
        aria-label={`Increase ${label}`}
        disabled={disabled || safeValue >= safeMax}
        onClick={() => onChange(Math.min(safeMax, safeValue + 1))}
      >
        <Plus size={14} />
      </Button>
    </div>
  );
}
