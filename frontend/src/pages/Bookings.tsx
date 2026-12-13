import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Ticket } from 'lucide-react';
import { bookingsApi } from '../api/bookings';
import type { Booking } from '../types';
import { ConfirmModal } from '../components/ConfirmModal';
import { BookingCardSkeleton } from '../components/LoadingSkeleton';
import { TicketCard } from '../components/TicketCard';

type Tab = 'confirmed' | 'cancelled';

export const Bookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [tab, setTab] = useState<Tab>('confirmed');

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      setLoading(true);
      setBookings(await bookingsApi.getUserBookings());
    } catch {
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!selectedBooking) return;
    try {
      setCancellingId(selectedBooking.id);
      setModalOpen(false);
      await bookingsApi.cancel(selectedBooking.id);
      toast.success('Booking cancelled');
      await load();
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || 'Failed to cancel';
      toast.error(msg);
    } finally {
      setCancellingId(null);
      setSelectedBooking(null);
    }
  };

  const confirmed = bookings.filter(b => b.status === 'confirmed');
  const cancelled  = bookings.filter(b => b.status === 'cancelled');
  const shown      = tab === 'confirmed' ? confirmed : cancelled;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-7">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#ede9ff' }}>
          <Ticket className="w-5 h-5" style={{ color: '#6C3CE5' }} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-gray-900">My Tickets</h1>
          <p className="text-sm text-gray-500">{confirmed.length} confirmed · {cancelled.length} cancelled</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit mb-8">
        {(['confirmed', 'cancelled'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all capitalize ${
              tab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t} {t === 'confirmed' ? `(${confirmed.length})` : `(${cancelled.length})`}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-5">
          {[...Array(2)].map((_, i) => <BookingCardSkeleton key={i} />)}
        </div>
      ) : shown.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="text-6xl mb-4">🎫</div>
          <p className="text-xl font-bold text-gray-900 mb-2">
            {tab === 'confirmed' ? 'No active tickets' : 'No cancelled bookings'}
          </p>
          <p className="text-gray-500 text-sm mb-6">
            {tab === 'confirmed' ? 'Book an event to see your tickets here.' : 'Cancelled bookings will appear here.'}
          </p>
          {tab === 'confirmed' && (
            <Link
              to="/events"
              className="inline-block px-6 py-3 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95"
              style={{ background: '#6C3CE5' }}
            >
              Browse Events
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {shown.map(booking => (
            <div key={booking.id}>
              <TicketCard booking={booking} />
              {booking.status === 'confirmed' && (
                <div className="mt-2 flex justify-end">
                  <button
                    onClick={() => { setSelectedBooking(booking); setModalOpen(true); }}
                    disabled={cancellingId === booking.id}
                    className="text-xs font-semibold text-red-500 hover:text-red-700 transition-colors disabled:opacity-40"
                  >
                    {cancellingId === booking.id ? 'Cancelling…' : 'Cancel this booking'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={modalOpen}
        title="Cancel Booking?"
        message={`Cancel your booking for "${selectedBooking?.event?.name}"? Seats will be returned to the event.`}
        confirmText="Yes, Cancel"
        cancelText="Keep It"
        variant="danger"
        onConfirm={handleCancel}
        onCancel={() => { setModalOpen(false); setSelectedBooking(null); }}
      />
    </div>
  );
};
