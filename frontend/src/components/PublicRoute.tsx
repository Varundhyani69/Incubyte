import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface PublicRouteProps {
  children: React.ReactNode;
}

/**
 * Wraps public-only pages (Login, Register).
 * Redirects authenticated users to their dashboard instead of showing the page.
 */
export const PublicRoute = ({ children }: PublicRouteProps) => {
  const { isAuthenticated, isAdmin, initializing } = useAuth();

  // Wait for localStorage to load — same reason as ProtectedRoute
  if (initializing) return null;

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/events'} replace />;
  }

  return <>{children}</>;
};
