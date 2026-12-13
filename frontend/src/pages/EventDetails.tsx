import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { eventsApi } from '../api/events';
import { bookingsApi } from '../api/bookings';
import type { Event } from '../types';
import { useAuth } from '../context/AuthContext';
import { EventImage } from '../components/EventImage';

function EventDetailSkeleton() {
  return (
    <div className="max-w-3xl mx-auto animate-pulse">
      <div className="h-4 bg-gray-200 rounded w-32 mb-6" />
      <div className="bg-white rounded-xl shadow-sm p-8">
        <div className="h-8 bg-gray-200 rounded w-2/3 mb-3" />
        <div className="h-5 bg-gray-200 rounded w-24 mb-6" />
        <div className="grid grid-cols-2 gap-6 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-24" />
                <div className="h-4 bg-gray-200 rounded w-36" />
              </div>
            </div>
          ))}
        </div>
        <div className="border-t pt-6">
          <div className="h-6 bg-gray-200 rounded w-40 mb-4" />
          <div className="h-10 bg-gray-200 rounded w-full" />
        </div>
      </div>
    </div>
  );
}

function SeatAvailability({ seats }: { seats: number }) {
  if (seats === 0) return <span className="text-sm font-semibold text-red-600">Sold out</span>;
  if (seats <= 20) return <span className="text-sm font-semibold text-red-600">Only {seats} left!</span>;
  if (seats <= 100) return <span className="text-sm font-semibold text-yellow-600">{seats} seats available</span>;
  return <span className="text-sm font-semibold text-green-600">{seats} seats available</span>;
}

export const EventDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [tickets, setTickets] = useState(1);

  useEffect(() => {
    if (id) loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const data = await eventsApi.getById(id!);
      setEvent(data);
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || 'Failed to load event';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (!event || tickets < 1 || tickets > event.seatsAvailable) {
      toast.error('Invalid number of tickets');
      return;
    }
    try {
      setBookingLoading(true);
      await bookingsApi.book(event.id, tickets);
      toast.success(`🎉 Booked ${tickets} ticket${tickets > 1 ? 's' : ''}!`);
      await loadEvent();
      setTimeout(() => navigate('/bookings'), 1500);
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Booking failed';
      toast.error(msg);
    } finally {
      setBookingLoading(false);
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

  if (loading) return <EventDetailSkeleton />;
  if (!event) return <div className="text-center py-12 text-gray-500">Event not found</div>;

  const price = typeof event.price === 'string' ? parseFloat(event.price) : event.price;
  const totalAmount = price * tickets;
  const isPast = new Date(event.dateTime) < new Date();

  const categoryColors: Record<string, string> = {
    concert: 'bg-purple-100 text-purple-700',
    sports: 'bg-green-100 text-green-700',
    conference: 'bg-blue-100 text-blue-700',
    theatre: 'bg-orange-100 text-orange-700',
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Banner image */}
        <EventImage
          imageUrl={event.imageUrl}
          category={event.category}
          name={event.name}
          heightClass="h-56 md:h-72"
        />
        <div className="p-8">
          {/* Title row */}
          <div className="flex items-start justify-between gap-4 mb-2">
            <h1 className="text-3xl font-bold text-gray-900 leading-tight">{event.name}</h1>
            {isPast && (
              <span className="flex-shrink-0 px-3 py-1 bg-gray-200 text-gray-500 rounded-full text-sm font-semibold">
                Event Ended
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mb-6">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${categoryColors[event.category] ?? 'bg-gray-100 text-gray-600'}`}>
              {event.category}
            </span>
            <span className="text-xs text-gray-400">Code: {event.eventCode}</span>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            <div className="flex items-start gap-3">
              <span className="text-2xl">📍</span>
              <div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-0.5">Venue</div>
                <div className="text-gray-800">{event.venue}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">📅</span>
              <div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-0.5">Date & Time</div>
                <div className="text-gray-800">{formatDate(event.dateTime)}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">🎫</span>
              <div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-0.5">Availability</div>
                <SeatAvailability seats={event.seatsAvailable} />
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">💰</span>
              <div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-0.5">Price per ticket</div>
                <div className="text-2xl font-bold text-indigo-600">
                  {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)}
                </div>
              </div>
            </div>
          </div>

          {/* Booking section */}
          <div className="border-t pt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Book Tickets</h2>

            {!isAuthenticated ? (
              <p className="text-sm text-gray-600">
                <button onClick={() => navigate('/login')} className="text-indigo-600 font-semibold hover:underline">
                  Sign in
                </button>{' '}
                to book tickets.
              </p>
            ) : isPast ? (
              <p className="text-gray-500 text-sm">This event has already taken place.</p>
            ) : event.seatsAvailable === 0 ? (
              <p className="text-red-600 font-semibold text-sm">This event is sold out.</p>
            ) : (
              <>
                <div className="flex items-end gap-4 mb-5">
                  <div className="flex-1">
                    <label htmlFor="tickets" className="block text-sm font-medium text-gray-700 mb-1.5">
                      Number of Tickets <span className="text-xs text-gray-400">(max 10)</span>
                    </label>
                    <input
                      id="tickets"
                      type="number"
                      min="1"
                      max={Math.min(event.seatsAvailable, 10)}
                      value={tickets}
                      onChange={(e) => setTickets(Math.max(1, Math.min(10, Number(e.target.value))))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                      aria-label="Number of tickets"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Total</div>
                    <div className="text-2xl font-bold text-indigo-600">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalAmount)}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={bookingLoading}
                  className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed active:scale-98 transition-all"
                  aria-label={`Confirm booking of ${tickets} ticket${tickets > 1 ? 's' : ''}`}
                >
                  {bookingLoading ? 'Processing…' : 'Confirm Booking'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
