import { describe, expect, it } from 'vitest';
import { getSafeReturnTo } from '@/modules/auth/utils/safe-return-to';

describe('getSafeReturnTo', () => {
  it('allows a valid internal route', () => {
    expect(getSafeReturnTo('/attendee/dashboard')).toBe('/attendee/dashboard');
  });

  it('preserves query parameters', () => {
    expect(getSafeReturnTo('/events?page=2')).toBe('/events?page=2');
  });

  it('rejects external URLs', () => {
    expect(getSafeReturnTo('https://evil.example')).toBe('/');
  });

  it('rejects protocol-relative URLs', () => {
    expect(getSafeReturnTo('//evil.example')).toBe('/');
  });

  it('rejects backslash-based URLs', () => {
    expect(getSafeReturnTo('/\\evil.example')).toBe('/');
  });

  it('uses the supplied fallback for invalid input', () => {
    expect(getSafeReturnTo(null, '/events')).toBe('/events');
  });
});
