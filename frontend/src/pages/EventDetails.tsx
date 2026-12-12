import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { eventsApi } from '../api/events';
import { bookingsApi } from '../api/bookings';
import type { Event } from '../types';
import { useAuth } from '../context/AuthContext';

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
      const errorMsg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Failed to load event details';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!event || tickets < 1 || tickets > event.seatsAvailable) {
      toast.error('Invalid number of tickets');
      return;
    }

    try {
      setBookingLoading(true);
      await bookingsApi.book(event.id, tickets);
      toast.success(`Successfully booked ${tickets} ticket${tickets > 1 ? 's' : ''}!`);
      await loadEvent();
      setTimeout(() => navigate('/bookings'), 1500);
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Failed to book tickets. Please try again.';
      toast.error(errorMsg);
    } finally {
      setBookingLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPrice = (price: string | number) =>
    typeof price === 'string' ? parseFloat(price) : price;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-gray-600">Loading event details...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Event not found</p>
      </div>
    );
  }

  const price = formatPrice(event.price);
  const totalAmount = price * tickets;
  const isAvailable = event.seatsAvailable > 0;

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => navigate('/events')}
        className="mb-6 text-indigo-600 hover:text-indigo-800 flex items-center"
      >
        ← Back to Events
      </button>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{event.name}</h1>
              <span className="inline-block mt-2 px-3 py-1 bg-indigo-100 text-indigo-800 text-sm font-semibold rounded-full capitalize">
                {event.category}
              </span>
            </div>
            {!isAvailable && (
              <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-semibold rounded-full">
                Sold Out
              </span>
            )}
          </div>

          {/* Event Code */}
          <p className="text-sm text-gray-400 mb-6">Code: {event.eventCode}</p>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-4">
              <div className="flex items-start">
                <span className="text-2xl mr-3">📍</span>
                <div>
                  <div className="font-semibold text-gray-900">Venue</div>
                  <div className="text-gray-700">{event.venue}</div>
                </div>
              </div>

              <div className="flex items-start">
                <span className="text-2xl mr-3">📅</span>
                <div>
                  <div className="font-semibold text-gray-900">Date & Time</div>
                  <div className="text-gray-700">{formatDate(event.dateTime)}</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start">
                <span className="text-2xl mr-3">🎫</span>
                <div>
                  <div className="font-semibold text-gray-900">Availability</div>
                  <div className="text-gray-700">
                    {isAvailable ? `${event.seatsAvailable} seats available` : 'No seats available'}
                  </div>
                </div>
              </div>

              <div className="flex items-start">
                <span className="text-2xl mr-3">💰</span>
                <div>
                  <div className="font-semibold text-gray-900">Price</div>
                  <div className="text-xl font-bold text-indigo-600">
                    ${price.toFixed(2)} per ticket
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Section */}
          <div className="border-t pt-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Book Your Tickets</h2>

            {!isAuthenticated ? (
              <p className="text-sm text-gray-600">
                Please{' '}
                <button
                  onClick={() => navigate('/login')}
                  className="text-indigo-600 font-semibold hover:underline"
                >
                  login
                </button>{' '}
                to book tickets.
              </p>
            ) : isAvailable ? (
              <>
                <div className="flex items-end gap-4 mb-4">
                  <div className="flex-1">
                    <label htmlFor="tickets" className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Tickets
                    </label>
                    <input
                      id="tickets"
                      type="number"
                      min="1"
                      max={event.seatsAvailable}
                      value={tickets}
                      onChange={(e) => setTickets(Number(e.target.value))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-700 mb-2">Total Amount</div>
                    <div className="text-2xl font-bold text-indigo-600">
                      ${totalAmount.toFixed(2)}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={bookingLoading}
                  className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {bookingLoading ? 'Processing...' : 'Confirm Booking'}
                </button>
              </>
            ) : (
              <p className="text-gray-500">This event is sold out.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
