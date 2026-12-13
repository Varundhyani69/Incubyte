import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Ticket, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function useBreadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);
  const crumbs: { label: string; path: string }[] = [{ label: 'Home', path: '/' }];
  let built = '';
  for (const seg of segments) {
    built += `/${seg}`;
    const isId = /^[0-9a-f-]{36}$/i.test(seg);
    const label = isId ? 'Details' : seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' ');
    crumbs.push({ label, path: built });
  }
  return crumbs;
}

function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const fn = () => setVisible(window.scrollY > 400);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);
  if (!visible) return null;
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      className="fixed bottom-6 right-6 w-11 h-11 rounded-full shadow-lg flex items-center justify-center z-50 transition-all hover:scale-110 active:scale-95"
      style={{ background: '#6C3CE5' }}
    >
      <span className="text-white text-lg font-bold">↑</span>
    </button>
  );
}

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const crumbs = useBreadcrumbs();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const handleLogout = () => { logout(); navigate('/login'); };

  const navLinks = [
    { to: '/events',   label: 'Browse Events', always: true },
    { to: '/bookings', label: 'My Tickets',     auth: true },
    { to: '/admin',    label: 'Dashboard',      admin: true },
  ].filter(l => l.admin ? isAdmin : l.auth ? isAuthenticated : true);

  return (
    <div className="min-h-screen bg-gray-50">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus:rounded focus:text-white" style={{ background: '#6C3CE5' }}>
        Skip to content
      </a>

      {/* Navbar */}
      <nav
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled ? 'bg-white shadow-md' : 'bg-white border-b border-gray-100'
        }`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 font-black text-xl tracking-tight" style={{ color: '#6C3CE5' }}>
              <Ticket className="w-6 h-6" />
              <span>EventBook</span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(l => (
                <Link
                  key={l.to}
                  to={l.to}
                  aria-current={pathname.startsWith(l.to) ? 'page' : undefined}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname.startsWith(l.to)
                      ? 'text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                  style={pathname.startsWith(l.to) ? { background: '#6C3CE5' } : {}}
                >
                  {l.label}
                </Link>
              ))}
            </div>

            {/* Desktop auth */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <span className="text-sm text-gray-500 max-w-[160px] truncate">{user?.email}</span>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 rounded-lg text-sm font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-gray-900 transition-colors">
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
                    style={{ background: '#6C3CE5' }}
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMenuOpen(v => !v)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
            {navLinks.map(l => (
              <Link
                key={l.to}
                to={l.to}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  pathname.startsWith(l.to) ? 'text-white' : 'text-gray-700 hover:bg-gray-50'
                }`}
                style={pathname.startsWith(l.to) ? { background: '#6C3CE5' } : {}}
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-gray-100 space-y-1">
              {isAuthenticated ? (
                <>
                  <p className="px-3 py-1 text-xs text-gray-400 truncate">{user?.email}</p>
                  <button onClick={handleLogout} className="w-full text-left px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">Sign out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg">Sign in</Link>
                  <Link to="/register" className="block px-3 py-2.5 text-sm font-semibold text-white rounded-lg" style={{ background: '#6C3CE5' }}>Get Started</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Breadcrumbs */}
      {crumbs.length > 1 && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-1 text-xs text-gray-500">
                {crumbs.map((c, i) => (
                  <li key={c.path} className="flex items-center gap-1">
                    {i > 0 && <ChevronRight className="w-3 h-3 text-gray-300" />}
                    {i === crumbs.length - 1
                      ? <span className="font-medium text-gray-700" aria-current="page">{c.label}</span>
                      : <Link to={c.path} className="hover:text-purple-600 transition-colors">{c.label}</Link>}
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      )}

      <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <ScrollToTop />
    </div>
  );
};
