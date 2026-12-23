import { describe, expect, it } from 'vitest';
import { getCurrencyFractionDigits, formatMinorCurrency, parseMajorToMinorUnits } from '@/shared/utils/money';

describe('shared money utilities', () => {
  it('always returns a usable currency precision', () => {
    expect(getCurrencyFractionDigits('BDT')).toBe(2);
    expect(getCurrencyFractionDigits('JPY')).toBe(0);
    expect(getCurrencyFractionDigits('KWD')).toBe(3);
  });

  it('formats and parses minor currency units', () => {
    expect(parseMajorToMinorUnits('1500.50', 'BDT')).toBe(150050);
    expect(formatMinorCurrency(150050, 'BDT')).toContain('1,500.50');
  });
});
