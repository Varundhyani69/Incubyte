import { useState, useEffect, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { eventsApi, type AdminStats } from '../api/events';
import type { Event } from '../types';
import { ConfirmModal } from '../components/ConfirmModal';
import { TableRowSkeleton } from '../components/LoadingSkeleton';
import { ImageUpload } from '../components/ImageUpload';
import { EventImage } from '../components/EventImage';

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

export const Admin = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);
  const [addSeatsEventId, setAddSeatsEventId] = useState<string | null>(null);
  const [additionalSeats, setAdditionalSeats] = useState(0);

  const [formData, setFormData] = useState({
    eventCode: '',
    name: '',
    venue: '',
    category: 'concert' as 'concert' | 'conference' | 'sports' | 'theatre',
    dateTime: '',
    price: 0,
    seatsAvailable: 0,
    imageUrl: '',
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [evData, stData] = await Promise.allSettled([
        eventsApi.getAll(),
        eventsApi.getAdminStats(),
      ]);
      if (evData.status === 'fulfilled') setEvents(evData.value);
      if (stData.status === 'fulfilled') setStats(stData.value);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ eventCode: '', name: '', venue: '', category: 'concert', dateTime: '', price: 0, seatsAvailable: 0, imageUrl: '' });
    setShowCreateForm(false);
    setEditingEvent(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingEvent) {
        await eventsApi.update(editingEvent.id, formData);
        toast.success('Event updated');
      } else {
        await eventsApi.create(formData);
        toast.success('Event created');
      }
      resetForm();
      await loadAll();
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Failed to save event';
      toast.error(msg);
    }
  };

  const handleEdit = (event: Event) => {
    setEditingEvent(event);
    const dt = event.dateTime.split('T');
    setFormData({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: dt[0] + 'T' + (dt[1]?.substring(0, 5) ?? '00:00'),
      price: typeof event.price === 'string' ? parseFloat(event.price) : event.price,
      seatsAvailable: event.seatsAvailable,
      imageUrl: event.imageUrl ?? '',
    });
    setShowCreateForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await eventsApi.delete(deleteTarget.id);
      toast.success('Event deleted');
      setDeleteTarget(null);
      await loadAll();
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Failed to delete event';
      toast.error(msg);
    }
  };

  const handleAddSeats = async (eventId: string) => {
    if (additionalSeats < 1) { toast.error('Enter at least 1 seat'); return; }
    try {
      await eventsApi.addSeats(eventId, additionalSeats);
      toast.success(`Added ${additionalSeats} seats`);
      setAddSeatsEventId(null);
      setAdditionalSeats(0);
      await loadAll();
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Failed to add seats';
      toast.error(msg);
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <button
          onClick={() => { resetForm(); setShowCreateForm((v) => !v); }}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 active:scale-95 transition-all text-sm font-semibold"
          aria-expanded={showCreateForm}
        >
          {showCreateForm ? '✕ Cancel' : '+ Create Event'}
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Events" value={stats.totalEvents} />
          <StatCard label="Confirmed Bookings" value={stats.confirmedBookings} />
          <StatCard label="Total Revenue" value={formatCurrency(stats.totalRevenue)} />
          <StatCard
            label="Cancellation Rate"
            value={`${stats.cancellationRate}%`}
            sub={`${stats.cancelledBookings} cancelled of ${stats.totalBookings}`}
          />
        </div>
      )}

      {/* Top events */}
      {stats?.topEvents && stats.topEvents.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Top Events by Tickets Sold</h2>
          <div className="space-y-2">
            {stats.topEvents.map((ev, i) => (
              <div key={ev.name} className="flex items-center justify-between text-sm">
                <span className="text-gray-700"><span className="text-gray-400 mr-2">{i + 1}.</span>{ev.name}</span>
                <span className="font-semibold text-indigo-600">{ev.tickets} tickets · {formatCurrency(ev.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create / Edit Form */}
      {showCreateForm && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">{editingEvent ? 'Edit Event' : 'Create New Event'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Event Code</label>
                <input type="text" required value={formData.eventCode}
                  onChange={(e) => setFormData({ ...formData, eventCode: e.target.value })}
                  placeholder="e.g. CONCERT2027"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Event Name</label>
                <input type="text" required value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
                <input type="text" required value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select required value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as typeof formData.category })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm bg-white"
                >
                  <option value="concert">Concert</option>
                  <option value="conference">Conference</option>
                  <option value="sports">Sports</option>
                  <option value="theatre">Theatre</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
                <input type="datetime-local" required value={formData.dateTime}
                  onChange={(e) => setFormData({ ...formData, dateTime: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Seats</label>
                <input type="number" required min="1" value={formData.seatsAvailable}
                  onChange={(e) => setFormData({ ...formData, seatsAvailable: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                <input type="number" required min="0" step="0.01" value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
            </div>
            <ImageUpload
              value={formData.imageUrl || undefined}
              onChange={(url) => setFormData({ ...formData, imageUrl: url })}
            />
            <div className="flex gap-2 pt-2">
              <button type="submit" className="px-5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-semibold transition-colors active:scale-95">
                {editingEvent ? 'Update Event' : 'Create Event'}
              </button>
              <button type="button" onClick={resetForm} className="px-5 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-semibold transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Events Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">All Events ({events.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50">
              <tr>
                {['', 'Event', 'Venue', 'Date', 'Seats', 'Price', 'Actions'].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {loading ? (
                [...Array(4)].map((_, i) => <TableRowSkeleton key={i} />)
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-gray-400">
                    <div className="text-4xl mb-2">📅</div>
                    <p>No events yet. Create the first one!</p>
                  </td>
                </tr>
              ) : (
                events.map((event) => {
                  const isPast = new Date(event.dateTime) < new Date();
                  return (
                    <tr key={event.id} className={`hover:bg-gray-50 transition-colors ${isPast ? 'opacity-60' : ''}`}>
                      <td className="px-3 py-3">
                        <EventImage
                          imageUrl={event.imageUrl}
                          category={event.category}
                          name={event.name}
                          heightClass="h-14"
                          className="w-20 rounded-lg"
                        />
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-sm font-semibold text-gray-900">{event.name}</div>
                        <div className="text-xs text-gray-500 capitalize">{event.category}
                          {isPast && <span className="ml-2 px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">Ended</span>}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-700">{event.venue}</td>
                      <td className="px-5 py-4 text-sm text-gray-700 whitespace-nowrap">{formatDate(event.dateTime)}</td>
                      <td className="px-5 py-4">
                        <div className="text-sm text-gray-700 mb-1">{event.seatsAvailable}</div>
                        {addSeatsEventId === event.id ? (
                          <div className="flex gap-1">
                            <input type="number" min="1" value={additionalSeats}
                              onChange={(e) => setAdditionalSeats(Number(e.target.value))}
                              className="w-16 px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                            <button onClick={() => handleAddSeats(event.id)} className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700">Add</button>
                            <button onClick={() => { setAddSeatsEventId(null); setAdditionalSeats(0); }} className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300">✕</button>
                          </div>
                        ) : (
                          <button onClick={() => setAddSeatsEventId(event.id)}
                            className="text-xs text-indigo-600 hover:text-indigo-800">
                            + Add seats
                          </button>
                        )}
                      </td>
                      <td className="px-5 py-4 text-sm font-semibold text-indigo-600">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
                          typeof event.price === 'string' ? parseFloat(event.price) : event.price
                        )}
                      </td>
                      <td className="px-5 py-4 text-right text-sm font-medium space-x-3 whitespace-nowrap">
                        <button onClick={() => handleEdit(event)} className="text-indigo-600 hover:text-indigo-900 transition-colors">Edit</button>
                        <button onClick={() => setDeleteTarget(event)} className="text-red-600 hover:text-red-900 transition-colors">Delete</button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirmation modal */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Event?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmText="Yes, Delete"
        cancelText="Keep Event"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
