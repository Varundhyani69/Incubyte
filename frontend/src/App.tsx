import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicRoute } from './components/PublicRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Events } from './pages/Events';
import { EventDetails } from './pages/EventDetails';
import { Bookings } from './pages/Bookings';
import { Admin } from './pages/Admin';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Home gets its own full-width layout (hero must bleed edge-to-edge) */}
            <Route path="/" element={<Home />} />

            {/* Login and Register are standalone split-panel pages */}
            {/* All other pages use the standard Layout with navbar */}
            <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
            <Route path="/events"   element={<Layout><Events /></Layout>} />
            <Route path="/events/:id" element={<Layout><EventDetails /></Layout>} />
            <Route path="/bookings" element={<Layout><ProtectedRoute><Bookings /></ProtectedRoute></Layout>} />
            <Route path="/admin"    element={<Layout><ProtectedRoute adminOnly><Admin /></ProtectedRoute></Layout>} />
            <Route path="*"         element={<Navigate to="/" replace />} />
          </Routes>

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { background: '#1e1b4b', color: '#fff', borderRadius: '10px' },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error:   { duration: 4000, iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
