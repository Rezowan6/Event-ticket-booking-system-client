import { describe, expect, it } from 'vitest';
import { parseEventSearchParams, toEventApiParams } from '@/modules/events/utils/event-search-params';

describe('event search params', () => {
  it('normalizes valid filters and clamps pagination to the server bounds', () => {
    const params = parseEventSearchParams({
      search: '  live music  ',
      city: 'Dhaka',
      category: 'CONCERT',
      availableOnly: 'true',
      page: '0',
      pageSize: '500',
      sortBy: 'title',
      sortOrder: 'desc',
    });

    expect(params).toMatchObject({
      search: 'live music',
      city: 'Dhaka',
      category: 'concert',
      availableOnly: true,
      page: 1,
      pageSize: 50,
      sortBy: 'title',
      sortOrder: 'desc',
    });
  });

  it('ignores unknown categories and malformed dates', () => {
    const params = parseEventSearchParams({ category: 'not-a-category', from: 'invalid', page: 'abc' });
    expect(params.category).toBeUndefined();
    expect(params.from).toBeUndefined();
    expect(params.page).toBe(1);
  });

  it('serializes only supported server query parameters', () => {
    expect(toEventApiParams({ city: 'Dhaka', availableOnly: true, page: 2, pageSize: 12 })).toEqual({
      city: 'Dhaka',
      availableOnly: true,
      sortBy: 'startsAt',
      sortOrder: 'asc',
      page: 2,
      pageSize: 12,
    });
  });
});
