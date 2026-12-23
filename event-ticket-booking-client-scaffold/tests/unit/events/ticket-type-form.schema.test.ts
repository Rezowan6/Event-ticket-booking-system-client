import { describe, expect, it } from 'vitest';
import { buildTicketTypeFormSchema } from '@/modules/events/schemas/ticket-type.schema';
import { parseMajorToMinorUnits, formatMinorCurrency } from '@/shared/utils/money';

const eventStartsAt = '2027-03-15T03:00:00.000Z';
const schema = buildTicketTypeFormSchema({
  eventStartsAt,
  timezone: 'Asia/Dhaka',
  committedQuantity: 4,
  editing: true,
});

const validValues = {
  name: 'General Admission',
  description: 'Standard entry ticket',
  price: '1500.50',
  currency: 'bdt',
  totalQuantity: 10,
  salesStartAt: '2027-03-01T09:00',
  salesEndAt: '2027-03-14T22:00',
  isActive: true,
};

describe('ticket type form schema', () => {
  it('accepts valid ticket details and a sales window before the event', () => {
    expect(schema.safeParse(validValues).success).toBe(true);
  });

  it('rejects capacity below reserved plus sold tickets', () => {
    const result = schema.safeParse({ ...validValues, totalQuantity: 3 });
    expect(result.success).toBe(false);
  });

  it('rejects a sales end later than the event start', () => {
    const result = schema.safeParse({ ...validValues, salesEndAt: '2027-03-15T10:00' });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid currency code', () => {
    const result = schema.safeParse({ ...validValues, currency: 'not-a-currency' });
    expect(result.success).toBe(false);
  });

  it('rejects excess fractional digits for the selected currency', () => {
    const result = schema.safeParse({ ...validValues, price: '12.345' });
    expect(result.success).toBe(false);
  });
});

describe('minor-unit money utilities', () => {
  it('converts BDT major units to integer minor units without float rounding', () => {
    expect(parseMajorToMinorUnits('1500.50', 'BDT')).toBe(150050);
  });

  it('supports currencies with zero or three fraction digits', () => {
    expect(parseMajorToMinorUnits('1500', 'JPY')).toBe(1500);
    expect(parseMajorToMinorUnits('1.234', 'KWD')).toBe(1234);
  });

  it('formats minor units with the currency fraction digits', () => {
    expect(formatMinorCurrency(150050, 'BDT')).toContain('1,500.50');
    expect(formatMinorCurrency(1500, 'JPY')).toContain('1,500');
  });

  it('rejects malformed or excessive monetary values', () => {
    expect(() => parseMajorToMinorUnits('1.2.3', 'BDT')).toThrow();
    expect(() => parseMajorToMinorUnits('1.001', 'BDT')).toThrow();
  });
});
