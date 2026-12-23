'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CalendarDays, Search, SlidersHorizontal, X } from 'lucide-react';
import { usePublicEvents } from '../hooks/use-public-events';
import { EVENT_CATEGORIES } from '../config/event-categories';
import {
  dateInputToIso,
  parseEventSearchParams,
  toDateInputValue,
} from '../utils/event-search-params';
import { EventCard } from './EventCard';
import { EmptyState } from '@/shared/components/feedback/EmptyState';
import { ErrorState } from '@/shared/components/feedback/ErrorState';
import { PageLoader } from '@/shared/components/feedback/PageLoader';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Select } from '@/shared/components/ui/Select';
import type { EventListParams } from '@/shared/types/domain.types';

export function EventDiscoveryPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const paramsRecord = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const params = useMemo(() => parseEventSearchParams(paramsRecord), [paramsRecord]);
  const currentSearch = params.search ?? '';
  const currentCity = params.city ?? '';
  const [searchDraftState, setSearchDraftState] = useState({
    source: currentSearch,
    value: currentSearch,
  });
  const [cityDraftState, setCityDraftState] = useState({ source: currentCity, value: currentCity });
  const searchDraft =
    searchDraftState.source === currentSearch ? searchDraftState.value : currentSearch;
  const cityDraft = cityDraftState.source === currentCity ? cityDraftState.value : currentCity;
  const eventsQuery = usePublicEvents(params);

  const updateParams = useCallback(
    (patch: Partial<EventListParams>) => {
      const next = new URLSearchParams(searchParams.toString());
      const merged = { ...params, ...patch };
      const keys: (keyof EventListParams)[] = [
        'search',
        'city',
        'category',
        'from',
        'to',
        'availableOnly',
        'sortBy',
        'sortOrder',
        'page',
        'pageSize',
      ];
      for (const key of keys) {
        const value = merged[key];
        if (value === undefined || value === '' || (key === 'availableOnly' && value === false))
          next.delete(key);
        else next.set(key, String(value));
      }
      const query = next.toString();
      router.replace(query ? pathname + '?' + query : pathname, { scroll: false });
    },
    [params, pathname, router, searchParams],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchDraft.trim() !== currentSearch)
        updateParams({ search: searchDraft.trim() || undefined, page: 1 });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchDraft, currentSearch, updateParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const city = cityDraft.trim();
      if (city.length >= 2 && city !== currentCity) updateParams({ city, page: 1 });
      else if (!city && currentCity) updateParams({ city: undefined, page: 1 });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [cityDraft, currentCity, updateParams]);

  function clearFilters() {
    setSearchDraftState({ source: currentSearch, value: '' });
    setCityDraftState({ source: currentCity, value: '' });
    router.replace(pathname, { scroll: false });
  }

  const hasFilters = Boolean(
    params.search ||
    params.city ||
    params.category ||
    params.from ||
    params.to ||
    params.availableOnly,
  );
  const page = eventsQuery.data?.meta.page ?? params.page ?? 1;
  const totalPages = eventsQuery.data?.meta.totalPages ?? 1;

  return (
    <div className="space-y-8">
      <section className="from-brand/15 via-surface to-accent/10 rounded-3xl bg-gradient-to-br px-5 py-8 sm:px-8 sm:py-10">
        <p className="text-brand text-xs font-bold tracking-[0.2em] uppercase">
          Discover experiences
        </p>
        <h1 className="text-foreground mt-3 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Find events worth showing up for.
        </h1>
        <p className="text-muted mt-3 max-w-2xl text-sm leading-6 sm:text-base">
          Explore published events, compare details and find the right experience for your next day
          out.
        </p>
        <div className="border-border bg-surface mt-6 flex max-w-2xl items-center gap-2 rounded-2xl border p-2 shadow-sm">
          <Search className="text-muted ml-2 shrink-0" size={19} aria-hidden="true" />
          <Input
            aria-label="Search events"
            placeholder="Search by event, venue or city"
            value={searchDraft}
            onChange={(event) =>
              setSearchDraftState({ source: currentSearch, value: event.target.value })
            }
            className="border-0 bg-transparent focus:ring-0"
          />
          {searchDraft ? (
            <Button
              variant="ghost"
              size="sm"
              aria-label="Clear search"
              onClick={() => setSearchDraftState({ source: currentSearch, value: '' })}
            >
              <X size={16} />
            </Button>
          ) : null}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="border-border bg-surface h-fit space-y-4 rounded-2xl border p-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={17} className="text-brand" />
            <h2 className="text-foreground font-semibold">Filters</h2>
          </div>
          <label className="text-foreground block space-y-2 text-sm font-medium">
            City
            <Input
              placeholder="e.g. Dhaka"
              value={cityDraft}
              onChange={(event) =>
                setCityDraftState({ source: currentCity, value: event.target.value })
              }
            />
          </label>
          <label className="text-foreground block space-y-2 text-sm font-medium">
            Category
            <Select
              value={params.category ?? ''}
              onChange={(event) =>
                updateParams({
                  category: (event.target.value || undefined) as EventListParams['category'],
                  page: 1,
                })
              }
            >
              <option value="">All categories</option>
              {EVENT_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </Select>
          </label>
          <label className="text-foreground block space-y-2 text-sm font-medium">
            From
            <Input
              type="date"
              value={toDateInputValue(params.from)}
              onChange={(event) =>
                updateParams({ from: dateInputToIso(event.target.value), page: 1 })
              }
            />
          </label>
          <label className="text-foreground block space-y-2 text-sm font-medium">
            To
            <Input
              type="date"
              value={toDateInputValue(params.to)}
              onChange={(event) =>
                updateParams({ to: dateInputToIso(event.target.value, true), page: 1 })
              }
            />
          </label>
          <label className="text-foreground flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={Boolean(params.availableOnly)}
              onChange={(event) =>
                updateParams({ availableOnly: event.target.checked || undefined, page: 1 })
              }
              className="size-4 accent-[var(--color-brand)]"
            />
            Tickets available only
          </label>
          <Button variant="outline" fullWidth onClick={clearFilters} disabled={!hasFilters}>
            Clear filters
          </Button>
        </aside>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-foreground text-xl font-semibold">Published events</h2>
              <p className="text-muted mt-1 text-sm">
                {eventsQuery.data?.meta.totalItems ?? 0} published events
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="event-sort" className="text-muted text-sm whitespace-nowrap">
                Sort by
              </label>
              <Select
                id="event-sort"
                value={(params.sortBy ?? 'startsAt') + ':' + (params.sortOrder ?? 'asc')}
                onChange={(event) => {
                  const [sortBy, sortOrder] = event.target.value.split(':') as [
                    'startsAt' | 'createdAt' | 'title',
                    'asc' | 'desc',
                  ];
                  updateParams({ sortBy, sortOrder, page: 1 });
                }}
                className="min-w-40"
              >
                <option value="startsAt:asc">Soonest first</option>
                <option value="startsAt:desc">Latest first</option>
                <option value="createdAt:desc">Recently added</option>
                <option value="title:asc">Name A–Z</option>
              </Select>
            </div>
          </div>
          {eventsQuery.isPending ? <PageLoader label="Finding published events..." /> : null}
          {eventsQuery.isError ? (
            <ErrorState
              message={eventsQuery.error.message}
              onRetry={() => void eventsQuery.refetch()}
            />
          ) : null}
          {eventsQuery.isSuccess && eventsQuery.data.data.length === 0 ? (
            <EmptyState
              title="No events found"
              description="Try changing your search or clearing one or more filters."
              icon={<CalendarDays size={28} />}
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : null}
          {eventsQuery.isSuccess && eventsQuery.data.data.length > 0 ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {eventsQuery.data.data.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
              <div className="border-border flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-muted text-sm">
                  Page {page} of {Math.max(totalPages, 1)}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateParams({ page: page - 1 })}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => updateParams({ page: page + 1 })}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}
