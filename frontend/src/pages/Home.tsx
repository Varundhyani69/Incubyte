import { Link } from 'react-router-dom';

export const Home = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center max-w-3xl mx-auto px-4">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-6">
          🎫 Event Ticket Booking System
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Discover amazing events, book tickets instantly, and manage your bookings all in one place.
        </p>
        
        <div className="flex justify-center gap-4 mb-12">
          <Link
            to="/events"
            className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-md"
          >
            Browse Events
          </Link>
          <Link
            to="/register"
            className="px-8 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-gray-50 transition-colors shadow-md border-2 border-indigo-600"
          >
            Get Started
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Search & Filter</h3>
            <p className="text-gray-600">
              Find events by location, date, or keywords. Our smart search makes it easy.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Instant Booking</h3>
            <p className="text-gray-600">
              Book your tickets in seconds with our fast and secure booking system.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-4xl mb-4">📱</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Manage Bookings</h3>
            <p className="text-gray-600">
              View all your bookings in one place and cancel if plans change.
            </p>
          </div>
        </div>

        <div className="mt-16 p-8 bg-indigo-50 rounded-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Demo Credentials</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left max-w-2xl mx-auto">
            <div className="bg-white p-4 rounded-md">
              <p className="font-semibold text-indigo-600 mb-2">Admin Access</p>
              <p className="text-sm text-gray-700">Email: admin@eventbooking.com</p>
              <p className="text-sm text-gray-700">Password: Admin@123</p>
            </div>
            <div className="bg-white p-4 rounded-md">
              <p className="font-semibold text-indigo-600 mb-2">Regular User</p>
              <p className="text-sm text-gray-700">Email: user@eventbooking.com</p>
              <p className="text-sm text-gray-700">Password: User@123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
