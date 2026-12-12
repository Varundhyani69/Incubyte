import { useState, useEffect } from 'react';
import { bookingsApi } from '../api/bookings';
import type { Booking } from '../types';

export const Bookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const data = await bookingsApi.getUserBookings();
      setBookings(data);
      setError('');
    } catch (err: any) {
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId: number) => {
    if (!confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      setCancellingId(bookingId);
      await bookingsApi.cancel(bookingId);
      await loadBookings();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="text-gray-600">Loading bookings...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Bookings</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <p className="text-gray-500 mb-4">You don't have any bookings yet</p>
          <a
            href="/events"
            className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Browse Events
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {booking.event?.title || 'Event'}
                    </h3>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        booking.status === 'confirmed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>

                  {booking.event && (
                    <>
                      <p className="text-gray-600 mb-3">{booking.event.description}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="space-y-2">
                          <div className="flex items-center text-gray-700">
                            <span className="font-medium mr-2">📍 Location:</span>
                            {booking.event.location}
                          </div>
                          <div className="flex items-center text-gray-700">
                            <span className="font-medium mr-2">📅 Event Date:</span>
                            {formatDate(booking.event.date)}
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center text-gray-700">
                            <span className="font-medium mr-2">🎫 Tickets:</span>
                            {booking.numberOfSeats}
                          </div>
                          <div className="flex items-center text-gray-700">
                            <span className="font-medium mr-2">💰 Total Paid:</span>
                            <span className="font-semibold text-indigo-600">
                              ${booking.totalAmount.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-3 text-sm text-gray-500">
                        Booked on: {formatDate(booking.bookingDate)}
                      </div>
                    </>
                  )}
                </div>

                {booking.status === 'confirmed' && (
                  <button
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancellingId === booking.id}
                    className="ml-4 px-4 py-2 bg-red-50 text-red-700 font-semibold rounded-md hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
