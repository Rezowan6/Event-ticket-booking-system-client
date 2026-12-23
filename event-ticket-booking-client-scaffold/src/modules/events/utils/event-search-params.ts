import type { EventCategory, EventListParams } from '@/shared/types/domain.types';

const categories = new Set<EventCategory>([
  'concert', 'conference', 'sports', 'festival', 'theater',
  'workshop', 'exhibition', 'meetup', 'other',
]);
type SearchRecord = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
function validDateTime(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function parseEventSearchParams(search: SearchRecord): EventListParams {
  const categoryValue = first(search.category)?.toLowerCase();
  const sortByValue = first(search.sortBy);
  const sortOrderValue = first(search.sortOrder);
  const pageValue = Number(first(search.page) ?? 1);
  const pageSizeValue = Number(first(search.pageSize) ?? 12);
  const from = validDateTime(first(search.from));
  const rawTo = validDateTime(first(search.to));
  const to = from && rawTo && new Date(rawTo) < new Date(from) ? undefined : rawTo;
  const cityValue = first(search.city)?.trim();

  return {
    ...(first(search.search)?.trim() ? { search: first(search.search)!.trim().slice(0, 100) } : {}),
    ...(cityValue && cityValue.length >= 2 ? { city: cityValue.slice(0, 100) } : {}),
    ...(categoryValue && categories.has(categoryValue as EventCategory) ? { category: categoryValue as EventCategory } : {}),
    ...(from ? { from } : {}),
    ...(to ? { to } : {}),
    ...(first(search.availableOnly) === 'true' ? { availableOnly: true } : {}),
    sortBy: sortByValue === 'createdAt' || sortByValue === 'title' ? sortByValue : 'startsAt',
    sortOrder: sortOrderValue === 'desc' ? 'desc' : 'asc',
    page: Number.isInteger(pageValue) ? Math.min(Math.max(pageValue, 1), 10_000) : 1,
    pageSize: Number.isInteger(pageSizeValue) ? Math.min(Math.max(pageSizeValue, 1), 50) : 12,
  };
}

export function toEventApiParams(params: EventListParams): Record<string, string | number | boolean> {
  return {
    ...(params.search ? { search: params.search } : {}),
    ...(params.city ? { city: params.city } : {}),
    ...(params.category ? { category: params.category } : {}),
    ...(params.from ? { from: params.from } : {}),
    ...(params.to ? { to: params.to } : {}),
    ...(params.availableOnly ? { availableOnly: true } : {}),
    sortBy: params.sortBy ?? 'startsAt',
    sortOrder: params.sortOrder ?? 'asc',
    page: params.page ?? 1,
    pageSize: params.pageSize ?? 12,
  };
}

export function toDateInputValue(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function dateInputToIso(value: string, endOfDay = false): string | undefined {
  if (!value) return undefined;
  const date = new Date(value + (endOfDay ? 'T23:59:59.999' : 'T00:00:00'));
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}
