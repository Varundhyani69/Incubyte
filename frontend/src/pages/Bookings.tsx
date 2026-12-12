import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { bookingsApi } from '../api/bookings';
import type { Booking } from '../types';
import { ConfirmModal } from '../components/ConfirmModal';
import { BookingCardSkeleton } from '../components/LoadingSkeleton';

export const Bookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      setLoading(true);
      const data = await bookingsApi.getUserBookings();
      setBookings(data);
    } catch (err: any) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const openCancelModal = (booking: Booking) => {
    setSelectedBooking(booking);
    setModalOpen(true);
  };

  const handleCancel = async () => {
    if (!selectedBooking) return;

    try {
      setCancellingId(selectedBooking.id);
      setModalOpen(false);
      
      await bookingsApi.cancel(selectedBooking.id);
      toast.success('Booking cancelled successfully');
      await loadBookings();
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Failed to cancel booking';
      toast.error(errorMessage);
    } finally {
      setCancellingId(null);
      setSelectedBooking(null);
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Bookings</h1>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <BookingCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Bookings</h1>

      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <div className="text-6xl mb-4">🎫</div>
          <p className="text-gray-500 mb-4 text-lg">You don't have any bookings yet</p>
          <p className="text-gray-400 text-sm mb-6">Start by browsing available events</p>
          <a
            href="/events"
            className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Browse Events
          </a>
        </div>
      ) : (
        <>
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
                        {booking.event?.name || 'Event'}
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
                        <p className="text-gray-600 mb-3 capitalize">{booking.event.category}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div className="space-y-2">
                            <div className="flex items-center text-gray-700">
                              <span className="font-medium mr-2">📍 Location:</span>
                              {booking.event.venue}
                            </div>
                            <div className="flex items-center text-gray-700">
                              <span className="font-medium mr-2">📅 Event Date:</span>
                              {formatDate(booking.event.dateTime)}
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
                                ${Number(booking.totalAmount).toFixed(2)}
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
                      onClick={() => openCancelModal(booking)}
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

          <ConfirmModal
            isOpen={modalOpen}
            title="Cancel Booking?"
            message={`Are you sure you want to cancel your booking for "${selectedBooking?.event?.name}"? This action cannot be undone, but your seats will be returned to the event.`}
            confirmText="Yes, Cancel Booking"
            cancelText="Keep Booking"
            variant="danger"
            onConfirm={handleCancel}
            onCancel={() => {
              setModalOpen(false);
              setSelectedBooking(null);
            }}
          />
        </>
      )}
    </div>
  );
};
