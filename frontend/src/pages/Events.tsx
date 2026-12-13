import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { eventsApi } from '../api/events';
import type { Event } from '../types';
import { EventsGridSkeleton } from '../components/LoadingSkeleton';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
const POLL_INTERVAL = 30_000; // 30 seconds

function SeatBadge({ seats, total }: { seats: number; total?: number }) {
  // If we don't have totalSeats just colour by absolute count
  const pct = total ? (seats / total) * 100 : seats > 100 ? 100 : (seats / 100) * 100;

  if (seats === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
        Sold Out
      </span>
    );
  }
  if (pct <= 10) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
        {seats} left — almost gone!
      </span>
    );
  }
  if (pct <= 50) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">
        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 inline-block" />
        {seats} seats available
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
      <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
      {seats} seats available
    </span>
  );
}

function CountdownBadge({ dateTime }: { dateTime: string }) {
  const [label, setLabel] = useState('');

  useEffect(() => {
    const compute = () => {
      const diff = new Date(dateTime).getTime() - Date.now();
      if (diff <= 0) { setLabel(''); return; }
      const days = Math.floor(diff / 86_400_000);
      const hrs = Math.floor((diff % 86_400_000) / 3_600_000);
      if (days > 0) setLabel(`In ${days}d ${hrs}h`);
      else {
        const mins = Math.floor((diff % 3_600_000) / 60_000);
        setLabel(`In ${hrs}h ${mins}m`);
      }
    };
    compute();
    const id = setInterval(compute, 60_000);
    return () => clearInterval(id);
  }, [dateTime]);

  if (!label) return null;
  return (
    <span className="text-xs text-indigo-600 font-medium">⏱ {label}</span>
  );
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatPrice(price: string | number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    typeof price === 'string' ? parseFloat(price) : price,
  );
}

export const Events = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  // Derive filter state from URL
  const searchQuery = searchParams.get('search') ?? '';
  const categoryFilter = searchParams.get('category') ?? '';
  const dateFilter = searchParams.get('date') ?? '';

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const updateParam = (key: string, value: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });
  };

  const loadEvents = useCallback(async (params?: {
    search?: string; category?: string; date?: string;
  }) => {
    try {
      const q = params?.search ?? searchParams.get('search') ?? '';
      const cat = params?.category ?? searchParams.get('category') ?? '';
      const dt = params?.date ?? searchParams.get('date') ?? '';

      let data: Event[];
      if (q) {
        data = await eventsApi.search(q);
        // Client-side filter by category / date if also set
        if (cat) data = data.filter((e) => e.category === cat);
        if (dt) data = data.filter((e) => e.dateTime.startsWith(dt));
      } else {
        const apiParams: Record<string, string> = {};
        if (cat) apiParams.category = cat;
        if (dt) apiParams.date = dt;
        data = await eventsApi.getAll(Object.keys(apiParams).length ? apiParams : undefined);
      }
      setEvents(data);
    } catch {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  // Initial load + re-load when URL params change (category/date — instant)
  useEffect(() => {
    setLoading(true);
    loadEvents();
  }, [categoryFilter, dateFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced search — 300 ms after typing stops
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setLoading(true);
      loadEvents({ search: searchQuery, category: categoryFilter, date: dateFilter });
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  // Polling — refresh seat counts every 30 s
  useEffect(() => {
    pollingRef.current = setInterval(() => {
      loadEvents(); // silent refresh, no spinner
    }, POLL_INTERVAL);
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, [loadEvents]);

  const clearFilters = () => setSearchParams({});

  const hasFilters = searchQuery || categoryFilter || dateFilter;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Browse Events</h1>

        {/* Search and Filters */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
                <input
                  id="search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => updateParam('search', e.target.value)}
                  placeholder="Search events by name or venue…"
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  aria-label="Search events"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                id="category"
                value={categoryFilter}
                onChange={(e) => updateParam('category', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
                aria-label="Filter by category"
              >
                <option value="">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                id="date"
                type="date"
                value={dateFilter}
                onChange={(e) => updateParam('date', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                aria-label="Filter by date"
              />
            </div>
          </div>

          {hasFilters && (
            <div className="mt-3 flex items-center gap-3 flex-wrap">
              {searchQuery && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm">
                  Search: <strong>{searchQuery}</strong>
                  <button onClick={() => updateParam('search', '')} className="ml-1 hover:text-indigo-900" aria-label="Remove search filter">×</button>
                </span>
              )}
              {categoryFilter && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm capitalize">
                  {categoryFilter}
                  <button onClick={() => updateParam('category', '')} className="ml-1 hover:text-indigo-900" aria-label="Remove category filter">×</button>
                </span>
              )}
              {dateFilter && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm">
                  {dateFilter}
                  <button onClick={() => updateParam('date', '')} className="ml-1 hover:text-indigo-900" aria-label="Remove date filter">×</button>
                </span>
              )}
              <button onClick={clearFilters} className="text-sm text-gray-500 hover:text-gray-700 underline">
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Events Grid */}
        {loading ? (
          <EventsGridSkeleton />
        ) : events.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="text-7xl mb-4">🎭</div>
            <p className="text-gray-700 text-xl font-semibold mb-2">No events found</p>
            <p className="text-gray-400 text-sm mb-6">
              {hasFilters ? 'Try adjusting your search or filters' : 'Check back soon for upcoming events'}
            </p>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const isPast = new Date(event.dateTime) < new Date();
              return (
                <div
                  key={event.id}
                  className={`bg-white rounded-xl border overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${
                    isPast ? 'border-gray-200 opacity-75' : 'border-gray-200 shadow-sm'
                  }`}
                >
                  {/* Category ribbon */}
                  <div className={`h-1.5 ${
                    event.category === 'concert' ? 'bg-purple-500' :
                    event.category === 'sports' ? 'bg-green-500' :
                    event.category === 'conference' ? 'bg-blue-500' : 'bg-orange-500'
                  }`} />

                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium capitalize">
                        {event.category}
                      </span>
                      {isPast ? (
                        <span className="inline-block px-2 py-0.5 bg-gray-200 text-gray-500 rounded text-xs font-semibold">
                          Event Ended
                        </span>
                      ) : (
                        <CountdownBadge dateTime={event.dateTime} />
                      )}
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 mb-3 leading-snug">
                      {event.name}
                    </h3>

                    <div className="space-y-1.5 mb-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <span>📍</span>
                        <span className="truncate">{event.venue}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>📅</span>
                        <span>{formatDate(event.dateTime)}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <SeatBadge seats={event.seatsAvailable} />
                      <span className="text-indigo-600 font-bold text-base">
                        {formatPrice(event.price)}
                      </span>
                    </div>

                    <Link
                      to={`/events/${event.id}`}
                      aria-label={`View details for ${event.name}`}
                      className={`block w-full text-center px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                        isPast || event.seatsAvailable === 0
                          ? 'bg-gray-100 text-gray-500 cursor-default pointer-events-none'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'
                      }`}
                    >
                      {isPast ? 'Event Ended' : event.seatsAvailable === 0 ? 'Sold Out' : 'Book Now'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
