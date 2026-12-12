import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [numberOfSeats, setNumberOfSeats] = useState(1);

  useEffect(() => {
    if (id) {
      loadEvent();
    }
  }, [id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const data = await eventsApi.getById(Number(id));
      setEvent(data);
      setError('');
    } catch (err: any) {
      setError('Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!event || numberOfSeats < 1 || numberOfSeats > event.availableSeats) {
      setError('Invalid number of seats');
      return;
    }

    try {
      setBookingLoading(true);
      setError('');
      await bookingsApi.book(event.id, numberOfSeats);
      setSuccess(`Successfully booked ${numberOfSeats} ticket(s)!`);
      
      // Reload event to get updated available seats
      await loadEvent();
      
      setTimeout(() => {
        navigate('/bookings');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to book tickets. Please try again.');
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

  const totalAmount = event.price * numberOfSeats;
  const isAvailable = event.availableSeats > 0;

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
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{event.title}</h1>
          
          <div className="prose max-w-none mb-6">
            <p className="text-gray-700">{event.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-4">
              <div className="flex items-start">
                <span className="text-2xl mr-3">📍</span>
                <div>
                  <div className="font-semibold text-gray-900">Location</div>
                  <div className="text-gray-700">{event.location}</div>
                </div>
              </div>
              
              <div className="flex items-start">
                <span className="text-2xl mr-3">📅</span>
                <div>
                  <div className="font-semibold text-gray-900">Date & Time</div>
                  <div className="text-gray-700">{formatDate(event.date)}</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start">
                <span className="text-2xl mr-3">🎫</span>
                <div>
                  <div className="font-semibold text-gray-900">Availability</div>
                  <div className="text-gray-700">
                    {event.availableSeats} / {event.totalSeats} seats available
                  </div>
                  {!isAvailable && (
                    <span className="inline-block mt-1 px-2 py-1 bg-red-100 text-red-800 text-sm font-semibold rounded">
                      Sold Out
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-start">
                <span className="text-2xl mr-3">💰</span>
                <div>
                  <div className="font-semibold text-gray-900">Price</div>
                  <div className="text-gray-700 text-xl font-bold text-indigo-600">
                    ${event.price} per ticket
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Section */}
          {isAvailable && (
            <div className="border-t pt-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Book Your Tickets</h2>
              
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                  {error}
                </div>
              )}
              
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4">
                  {success}
                </div>
              )}

              <div className="flex items-end gap-4 mb-4">
                <div className="flex-1">
                  <label htmlFor="seats" className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Tickets
                  </label>
                  <input
                    id="seats"
                    type="number"
                    min="1"
                    max={event.availableSeats}
                    value={numberOfSeats}
                    onChange={(e) => setNumberOfSeats(Number(e.target.value))}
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
                disabled={bookingLoading || !isAvailable}
                className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {bookingLoading ? 'Processing...' : 'Confirm Booking'}
              </button>

              {!isAuthenticated && (
                <p className="mt-3 text-sm text-gray-600 text-center">
                  Please <span className="text-indigo-600 font-semibold">login</span> to book tickets
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
