import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Calendar, MapPin, Clock, SlidersHorizontal, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { eventsApi } from '../api/events';
import type { Event } from '../types';
import { EventsGridSkeleton } from '../components/LoadingSkeleton';
import { EventImage } from '../components/EventImage';

const FILTER_CHIPS = [
  { label: 'All',        value: '' },
  { label: 'Concerts',   value: 'concert' },
  { label: 'Sports',     value: 'sports' },
  { label: 'Theatre',    value: 'theatre' },
  { label: 'Conferences',value: 'conference' },
];

function SeatDot({ seats }: { seats: number }) {
  if (seats === 0)   return <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />;
  if (seats <= 20)   return <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />;
  if (seats <= 100)  return <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />;
  return                    <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />;
}

function EventCard({ event }: { event: Event }) {
  const price = typeof event.price === 'string' ? parseFloat(event.price) : event.price;
  const isPast = new Date(event.dateTime) < new Date();

  return (
    <div className={`bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-200 hover:-translate-y-1 group ${isPast ? 'opacity-70' : ''}`}>
      {/* Image */}
      <div className="relative">
        <EventImage imageUrl={event.imageUrl} category={event.category} name={event.name} heightClass="h-44" />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          <span className="px-2 py-1 rounded-full text-[10px] font-bold bg-black/50 text-white backdrop-blur-sm capitalize">
            {event.category}
          </span>
        </div>
        {isPast && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="px-3 py-1.5 bg-white/90 text-gray-700 font-bold text-xs rounded-full">Event Ended</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-gray-900 mb-3 leading-snug group-hover:text-purple-700 transition-colors line-clamp-2">
          {event.name}
        </h3>

        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
            {new Date(event.dateTime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
            {new Date(event.dateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <MapPin className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>

        {/* Seat indicator */}
        <div className="flex items-center gap-1.5 mb-4">
          <SeatDot seats={event.seatsAvailable} />
          <span className="text-xs text-gray-500">
            {event.seatsAvailable === 0 ? 'Sold out' : `${event.seatsAvailable} seats left`}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">From</p>
            <p className="font-black text-purple-700 text-lg leading-none">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)}
            </p>
          </div>
          <Link
            to={`/events/${event.id}`}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition-all active:scale-95 ${
              isPast || event.seatsAvailable === 0
                ? 'bg-gray-300 cursor-not-allowed pointer-events-none'
                : 'hover:opacity-90'
            }`}
            style={!isPast && event.seatsAvailable > 0 ? { background: '#6C3CE5' } : {}}
            aria-label={`Book ${event.name}`}
          >
            {isPast ? 'Ended' : event.seatsAvailable === 0 ? 'Sold Out' : 'Book Now'}
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Events = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const searchQuery    = searchParams.get('search')   ?? '';
  const categoryFilter = searchParams.get('category') ?? '';
  const dateFilter     = searchParams.get('date')     ?? '';

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateParam = (key: string, value: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      value ? next.set(key, value) : next.delete(key);
      return next;
    });
  };

  const loadEvents = useCallback(async () => {
    try {
      const q   = searchParams.get('search')   ?? '';
      const cat = searchParams.get('category') ?? '';
      const dt  = searchParams.get('date')     ?? '';
      let data: Event[];
      if (q) {
        data = await eventsApi.search(q);
        if (cat) data = data.filter(e => e.category === cat);
        if (dt)  data = data.filter(e => e.dateTime.startsWith(dt));
      } else {
        const params: Record<string, string> = {};
        if (cat) params.category = cat;
        if (dt)  params.date = dt;
        data = await eventsApi.getAll(Object.keys(params).length ? params : undefined);
      }
      setEvents(data);
    } catch {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    loadEvents();
  }, [categoryFilter, dateFilter]);                      // instant on category/date change

  useEffect(() => {                                      // debounce on text search
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { setLoading(true); loadEvents(); }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchQuery]);                                     // eslint-disable-line react-hooks/exhaustive-deps

  // 30-second seat count polling
  useEffect(() => {
    const id = setInterval(() => loadEvents(), 30_000);
    return () => clearInterval(id);
  }, [loadEvents]);

  const hasFilters = searchQuery || categoryFilter || dateFilter;
  const clearAll   = () => setSearchParams({});

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Browse Events</h1>
          <p className="text-gray-500 text-sm mt-0.5">{loading ? 'Loading…' : `${events.length} event${events.length !== 1 ? 's' : ''} found`}</p>
        </div>
        <button
          onClick={() => setShowFilters(v => !v)}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold border transition-all ${
            showFilters || hasFilters ? 'border-purple-300 text-purple-700 bg-purple-50' : 'border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {hasFilters && <span className="w-5 h-5 rounded-full bg-purple-600 text-white text-xs flex items-center justify-center font-bold">!</span>}
        </button>
      </div>

      {/* Filter chip bar — always visible */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 mb-5">
        {FILTER_CHIPS.map(chip => (
          <button
            key={chip.label}
            onClick={() => updateParam('category', chip.value)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
              categoryFilter === chip.value
                ? 'text-white border-transparent shadow-sm'
                : 'bg-white border-gray-200 text-gray-600 hover:border-purple-300 hover:text-purple-700'
            }`}
            style={categoryFilter === chip.value ? { background: '#6C3CE5', borderColor: '#6C3CE5' } : {}}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Expanded filter panel */}
      {showFilters && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search events, venues…"
                value={searchQuery}
                onChange={e => updateParam('search', e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:border-transparent"
                style={{ '--tw-ring-color': '#6C3CE5' } as React.CSSProperties}
                aria-label="Search events"
              />
            </div>
            {/* Date */}
            <input
              type="date"
              value={dateFilter}
              onChange={e => updateParam('date', e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 focus:outline-none focus:ring-2 focus:border-transparent"
              aria-label="Filter by date"
            />
          </div>

          {hasFilters && (
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              {searchQuery    && <Chip label={`"${searchQuery}"`}  onRemove={() => updateParam('search', '')} />}
              {categoryFilter && <Chip label={categoryFilter}      onRemove={() => updateParam('category', '')} />}
              {dateFilter     && <Chip label={dateFilter}          onRemove={() => updateParam('date', '')} />}
              <button onClick={clearAll} className="text-xs text-gray-400 hover:text-gray-600 underline transition-colors">Clear all</button>
            </div>
          )}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <EventsGridSkeleton />
      ) : events.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <p className="text-6xl mb-4">🎭</p>
          <p className="text-xl font-bold text-gray-900 mb-2">No events found</p>
          <p className="text-gray-500 text-sm mb-6">{hasFilters ? 'Try different filters' : 'Check back soon'}</p>
          {hasFilters && (
            <button onClick={clearAll} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white hover:opacity-90 transition-all" style={{ background: '#6C3CE5' }}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(e => <EventCard key={e.id} event={e} />)}
        </div>
      )}
    </div>
  );
};

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
      {label}
      <button onClick={onRemove} aria-label={`Remove ${label} filter`} className="hover:text-purple-900">
        <X className="w-3 h-3" />
      </button>
    </span>
  );
}
