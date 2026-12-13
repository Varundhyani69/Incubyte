import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, Menu, X, Calendar, MapPin, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { eventsApi } from '../api/events';
import { EventImage } from '../components/EventImage';
import { HeroSection } from '../components/HeroSection';
import { CategoryIcons } from '../components/CategoryIcons';
import { FeaturesSection } from '../components/FeaturesSection';
import { Testimonials } from '../components/Testimonials';
import { FAQ } from '../components/FAQ';
import { Footer } from '../components/Footer';
import type { Event } from '../types';

/* ── Inline navbar for the home page ─────────────────────────────── */
function HomeNav() {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white shadow-md' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link to="/" className={`flex items-center gap-2 font-black text-xl transition-colors ${scrolled ? '' : 'text-white'}`} style={scrolled ? { color: '#6C3CE5' } : {}}>
          <Ticket className="w-6 h-6" />
          EventBook
        </Link>

        {/* Desktop */}
        <nav className="hidden md:flex items-center gap-6">
          <Link to="/events" className={`text-sm font-medium transition-colors ${scrolled ? 'text-gray-700 hover:text-purple-700' : 'text-white/80 hover:text-white'}`}>Events</Link>
          {isAuthenticated && (
            <Link to="/bookings" className={`text-sm font-medium transition-colors ${scrolled ? 'text-gray-700 hover:text-purple-700' : 'text-white/80 hover:text-white'}`}>My Tickets</Link>
          )}
          {isAdmin && (
            <Link to="/admin" className={`text-sm font-medium transition-colors ${scrolled ? 'text-gray-700 hover:text-purple-700' : 'text-white/80 hover:text-white'}`}>Dashboard</Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all ${scrolled ? 'border-gray-200 text-gray-700 hover:bg-gray-50' : 'border-white/30 text-white hover:bg-white/10'}`}
            >
              Sign out
            </button>
          ) : (
            <>
              <Link to="/login" className={`text-sm font-semibold transition-colors ${scrolled ? 'text-gray-700' : 'text-white'}`}>Sign in</Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95"
                style={{ background: '#6C3CE5' }}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          className={`md:hidden p-2 rounded-lg transition-colors ${scrolled ? 'text-gray-700 hover:bg-gray-100' : 'text-white hover:bg-white/10'}`}
          onClick={() => setMenuOpen(v => !v)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-1 shadow-lg">
          <Link to="/events" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">Events</Link>
          {isAuthenticated ? (
            <>
              <Link to="/bookings" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">My Tickets</Link>
              <button onClick={() => { logout(); navigate('/login'); }} className="w-full text-left px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">Sign in</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2.5 text-sm font-bold text-white rounded-lg text-center" style={{ background: '#6C3CE5' }}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

/* ── Minimal event card for the homepage strip ───────────────────── */
function HomepageEventCard({ event }: { event: Event }) {
  const price = typeof event.price === 'string' ? parseFloat(event.price) : event.price;
  const isPast = new Date(event.dateTime) < new Date();

  return (
    <Link
      to={`/events/${event.id}`}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-200 hover:-translate-y-1 group border border-gray-100 block"
    >
      <EventImage imageUrl={event.imageUrl} category={event.category} name={event.name} heightClass="h-44" />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2 group-hover:text-purple-700 transition-colors">{event.name}</h3>
          {isPast && <span className="flex-shrink-0 px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded text-[10px] font-semibold">Ended</span>}
        </div>
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5 text-purple-400" />
            {new Date(event.dateTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Clock className="w-3.5 h-3.5 text-purple-400" />
            {new Date(event.dateTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <MapPin className="w-3.5 h-3.5 text-purple-400" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-black text-purple-700">
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)}
          </span>
          <span
            className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all ${isPast || event.seatsAvailable === 0 ? 'bg-gray-400 cursor-not-allowed' : 'hover:opacity-90'}`}
            style={!isPast && event.seatsAvailable > 0 ? { background: '#6C3CE5' } : {}}
          >
            {isPast ? 'Ended' : event.seatsAvailable === 0 ? 'Sold Out' : 'Book Now'}
          </span>
        </div>
      </div>
    </Link>
  );
}

/* ── Home page ───────────────────────────────────────────────────── */
export const Home = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await eventsApi.getAll();
      setEvents(data.slice(0, 6));
    } catch { /* silent */ } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-screen">
      <HomeNav />

      {/* Hero */}
      <HeroSection />

      {/* Category icons */}
      <CategoryIcons />

      {/* Featured events */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase mb-2 text-purple-700 bg-purple-100">Featured</span>
              <h2 className="text-3xl font-black text-gray-900">Upcoming Events</h2>
            </div>
            <Link to="/events" className="text-sm font-semibold text-purple-600 hover:text-purple-800 transition-colors flex items-center gap-1">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-2xl h-72 animate-pulse" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-2xl">
              <p className="text-5xl mb-3">🎭</p>
              <p className="text-gray-500 font-medium">No events yet — check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map(e => <HomepageEventCard key={e.id} event={e} />)}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <FeaturesSection />

      {/* Testimonials */}
      <Testimonials />

      {/* FAQ */}
      <FAQ />

      {/* Final CTA */}
      <section style={{ background: 'linear-gradient(135deg, #1a0a42 0%, #6C3CE5 100%)' }} className="py-20">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-black text-white mb-4">Ready to book your next experience?</h2>
          <p className="text-white/70 mb-8">Join thousands of event-goers who trust EventBook for every occasion.</p>
          <Link
            to="/events"
            className="inline-block px-8 py-4 bg-white rounded-xl font-black text-sm transition-all hover:scale-105 active:scale-95 shadow-xl"
            style={{ color: '#6C3CE5' }}
          >
            Browse All Events →
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};
