import { Calendar, Clock, MapPin, Hash, Download } from 'lucide-react';
import type { Booking } from '../types';

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
function formatTime(d: string) {
  return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

const CATEGORY_COLORS: Record<string, { from: string; to: string; badge: string }> = {
  concert:    { from: '#6C3CE5', to: '#a855f7', badge: '#ede9ff' },
  sports:     { from: '#059669', to: '#34d399', badge: '#d1fae5' },
  theatre:    { from: '#ea580c', to: '#fb923c', badge: '#ffedd5' },
  conference: { from: '#2563eb', to: '#60a5fa', badge: '#dbeafe' },
};

interface TicketCardProps {
  booking: Booking;
}

/** Short booking reference from UUID */
function shortRef(id: string) {
  return id.replace(/-/g, '').slice(0, 8).toUpperCase();
}

/** Simple barcode-like decoration */
function Barcode() {
  const widths = [2,1,3,1,2,1,2,3,1,2,1,3,2,1,2,1,3,1,2,2,1,3,1,2,1];
  return (
    <div className="flex items-end gap-px h-8">
      {widths.map((w, i) => (
        <div
          key={i}
          className={`bg-current rounded-sm ${i % 3 === 0 ? 'opacity-100' : i % 2 === 0 ? 'opacity-60' : 'opacity-30'}`}
          style={{ width: `${w * 2}px`, height: `${60 + (i % 4) * 10}%` }}
        />
      ))}
    </div>
  );
}

export function TicketCard({ booking }: TicketCardProps) {
  const event = booking.event;
  const cat = event?.category ?? 'concert';
  const colors = CATEGORY_COLORS[cat] ?? CATEGORY_COLORS.concert;
  const isCancelled = booking.status === 'cancelled';
  const ref = shortRef(booking.id);

  return (
    <div
      className={`relative flex rounded-2xl overflow-hidden shadow-lg transition-all duration-200 ${
        isCancelled ? 'opacity-60 grayscale' : 'hover:-translate-y-1 hover:shadow-2xl'
      }`}
      style={{ minHeight: 160 }}
    >
      {/* ── Left stripe: coloured header ── */}
      <div
        className="flex flex-col justify-between p-5 text-white flex-shrink-0 relative"
        style={{
          width: 220,
          background: `linear-gradient(160deg, ${colors.from}, ${colors.to})`,
        }}
      >
        {/* Category badge */}
        <div>
          <span
            className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2"
            style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}
          >
            {cat}
          </span>
          <p className="font-black text-base leading-tight line-clamp-2">
            {event?.name ?? 'Event'}
          </p>
        </div>

        {/* Price */}
        <div>
          <p className="text-white/60 text-[10px] uppercase tracking-wider">Total paid</p>
          <p className="font-black text-xl">
            ${Number(booking.totalPrice).toFixed(2)}
          </p>
        </div>
      </div>

      {/* ── Perforation notch ── */}
      <div className="relative flex flex-col justify-center">
        {/* Top notch */}
        <div
          className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full"
          style={{ background: '#f9fafb', zIndex: 1 }}
        />
        {/* Dashed tear line */}
        <div className="w-px h-full border-l-2 border-dashed border-gray-300" />
        {/* Bottom notch */}
        <div
          className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full"
          style={{ background: '#f9fafb', zIndex: 1 }}
        />
      </div>

      {/* ── Right: event details ── */}
      <div className="flex-1 bg-white p-5 flex flex-col justify-between min-w-0">
        <div className="space-y-2">
          {event && (
            <>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Calendar className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                {formatDate(event.dateTime)}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Clock className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                {formatTime(event.dateTime)}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <MapPin className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                <span className="truncate">{event.venue}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Hash className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
              </div>
            </>
          )}
        </div>

        {/* Bottom: barcode + ref + status */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-end justify-between gap-3">
          <div>
            <div className="text-gray-400 mb-1">
              <Barcode />
            </div>
            <p className="text-[10px] font-mono tracking-widest text-gray-400">#{ref}</p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isCancelled
                  ? 'bg-red-100 text-red-600'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {booking.status}
            </span>
            {!isCancelled && (
              <button
                className="flex items-center gap-1 text-[10px] font-semibold text-purple-600 hover:text-purple-800 transition-colors"
                onClick={() => {
                  const text = `Booking Ref: #${ref}\nEvent: ${event?.name}\nDate: ${event ? formatDate(event.dateTime) : ''}\nVenue: ${event?.venue}\nTickets: ${booking.tickets}\nTotal: $${Number(booking.totalPrice).toFixed(2)}`;
                  const blob = new Blob([text], { type: 'text/plain' });
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = `ticket-${ref}.txt`;
                  a.click();
                }}
                aria-label="Download ticket"
              >
                <Download className="w-3 h-3" />
                Save
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
