import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

export function HeroSection() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) navigate(`/events?search=${encodeURIComponent(query.trim())}`);
    else navigate('/events');
  };

  return (
    <section className="relative min-h-[88vh] flex items-center overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&q=80')`,
        }}
        aria-hidden="true"
      />
      {/* Gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, rgba(26,10,66,0.92) 0%, rgba(108,60,229,0.75) 60%, rgba(26,10,66,0.65) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-2xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6 bg-white/15 text-white backdrop-blur-sm border border-white/20">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Live events happening now
          </div>

          <h1 className="text-5xl sm:text-6xl font-black text-white leading-tight mb-5 tracking-tight">
            Find Your Next<br />
            <span style={{ color: '#c4b5fd' }}>Unforgettable</span><br />
            Experience
          </h1>

          <p className="text-white/75 text-lg mb-10 leading-relaxed max-w-lg">
            Discover concerts, sports, theatre and more. Secure your spot in seconds with instant digital tickets.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="flex gap-0 max-w-xl">
            <div className="flex-1 flex items-center gap-3 bg-white rounded-l-2xl px-5 py-4 shadow-xl">
              <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search events, artists, venues…"
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="flex-1 text-gray-800 placeholder-gray-400 outline-none text-sm bg-transparent font-medium"
                aria-label="Search events"
              />
            </div>
            <button
              type="submit"
              className="px-7 py-4 rounded-r-2xl text-white font-bold text-sm shadow-xl transition-all hover:opacity-90 active:scale-95 flex-shrink-0"
              style={{ background: '#6C3CE5' }}
            >
              Search
            </button>
          </form>

          {/* Quick links */}
          <div className="flex flex-wrap gap-2 mt-6">
            {['Concerts', 'Sports', 'Theatre', 'Conferences'].map(tag => (
              <button
                key={tag}
                onClick={() => navigate(`/events?category=${tag.toLowerCase()}`)}
                className="px-4 py-1.5 rounded-full text-xs font-semibold bg-white/15 text-white hover:bg-white/25 transition-all backdrop-blur-sm border border-white/20 hover:border-white/40"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stat strip at bottom */}
      <div className="absolute bottom-0 left-0 right-0 bg-black/30 backdrop-blur-md border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-3 gap-4 max-w-sm sm:max-w-none">
          {[
            { n: '50K+', label: 'Happy attendees' },
            { n: '200+', label: 'Events monthly' },
            { n: '99%',  label: 'Satisfaction rate' },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="text-white font-black text-xl">{s.n}</p>
              <p className="text-white/60 text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
