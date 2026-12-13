import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function useBreadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  const crumbs: { label: string; path: string }[] = [{ label: 'Home', path: '/' }];
  let built = '';
  for (const seg of segments) {
    built += `/${seg}`;
    // Skip UUID-looking segments — parent already names it
    const isId = /^[0-9a-f-]{36}$/i.test(seg);
    const label = isId
      ? 'Details'
      : seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' ');
    crumbs.push({ label, path: built });
  }
  return crumbs;
}

function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      className="fixed bottom-6 right-6 w-11 h-11 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-indigo-700 active:scale-90 transition-all z-50"
    >
      ↑
    </button>
  );
}

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const crumbs = useBreadcrumbs();

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/events', label: 'Events', always: true },
    { to: '/bookings', label: 'My Bookings', auth: true },
    { to: '/admin', label: 'Admin', admin: true },
  ].filter((l) => {
    if (l.admin) return isAdmin;
    if (l.auth) return isAuthenticated;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Skip to content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-indigo-600 focus:text-white focus:rounded"
      >
        Skip to content
      </a>

      <nav className="bg-white shadow-sm border-b border-gray-200" role="navigation" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo + desktop links */}
            <div className="flex items-center">
              <Link to="/" className="text-xl font-bold text-indigo-600 mr-8 flex-shrink-0">
                🎫 EventBook
              </Link>
              <div className="hidden md:flex items-center space-x-1">
                {navLinks.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      pathname.startsWith(l.to)
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-gray-700 hover:text-indigo-600 hover:bg-gray-50'
                    }`}
                    aria-current={pathname.startsWith(l.to) ? 'page' : undefined}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Desktop auth */}
            <div className="hidden md:flex items-center space-x-3">
              {isAuthenticated ? (
                <>
                  <span className="text-sm text-gray-600">
                    {user?.email}
                    {isAdmin && <span className="ml-1 text-indigo-600 font-semibold">(Admin)</span>}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-md text-sm font-medium transition-colors active:scale-95"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">
                    Login
                  </Link>
                  <Link to="/register" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors">
                    Register
                  </Link>
                </>
              )}
            </div>

            {/* Mobile hamburger */}
            <div className="md:hidden flex items-center">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                className="p-2 rounded-md text-gray-600 hover:text-indigo-600 hover:bg-gray-100 transition-colors"
              >
                {menuOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname.startsWith(l.to)
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-gray-100">
              {isAuthenticated ? (
                <>
                  <p className="px-3 py-1 text-xs text-gray-500">{user?.email}</p>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">Login</Link>
                  <Link to="/register" className="block px-3 py-2 rounded-md text-sm font-medium text-indigo-600 hover:bg-indigo-50">Register</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Breadcrumbs — only on nested pages */}
      {crumbs.length > 1 && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center space-x-1 text-sm text-gray-500">
                {crumbs.map((crumb, i) => (
                  <li key={crumb.path} className="flex items-center">
                    {i > 0 && <span className="mx-1 text-gray-300">/</span>}
                    {i === crumbs.length - 1 ? (
                      <span className="text-gray-900 font-medium" aria-current="page">{crumb.label}</span>
                    ) : (
                      <Link to={crumb.path} className="hover:text-indigo-600 transition-colors">{crumb.label}</Link>
                    )}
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
