# Event Ticket Booking System - Frontend

Modern, responsive React + TypeScript frontend for the Event Ticket Booking System.

## Tech Stack

- **React 18** with TypeScript
- **Vite** - Next generation frontend tooling
- **React Router 6** - Client-side routing
- **Axios** - HTTP client with interceptors
- **Tailwind CSS 4** - Utility-first CSS framework
- **Context API** - State management for authentication

## Features

### User Features
- 🔐 Authentication (Login/Register)
- 🎫 Browse events with search and filters
- 📅 Filter by location and date
- 💳 Book multiple tickets
- 📋 View booking history
- ❌ Cancel bookings

### Admin Features
- ➕ Create new events
- ✏️ Edit existing events
- 🗑️ Delete events
- 🪑 Add more seats to events
- 📊 Manage all events from dashboard

### UI/UX Highlights
- Fully responsive design (mobile, tablet, desktop)
- Real-time form validation
- Error and success notifications
- Loading states for better UX
- Protected routes with automatic redirects
- JWT token auto-refresh
- Persistent authentication (localStorage)

## Project Structure

```
frontend/
├── src/
│   ├── api/              # API client and service layer
│   │   ├── client.ts     # Axios instance with interceptors
│   │   ├── auth.ts       # Authentication API calls
│   │   ├── events.ts     # Events API calls
│   │   └── bookings.ts   # Bookings API calls
│   ├── components/       # Reusable components
│   │   ├── Layout.tsx    # App layout with navigation
│   │   └── ProtectedRoute.tsx  # Auth guard component
│   ├── context/          # React Context providers
│   │   └── AuthContext.tsx  # Authentication state
│   ├── pages/            # Page components
│   │   ├── Home.tsx      # Landing page
│   │   ├── Login.tsx     # Login form
│   │   ├── Register.tsx  # Registration form
│   │   ├── Events.tsx    # Events listing with filters
│   │   ├── EventDetails.tsx  # Event details & booking
│   │   ├── Bookings.tsx  # User bookings management
│   │   └── Admin.tsx     # Admin dashboard
│   ├── types/            # TypeScript type definitions
│   │   └── index.ts      # Shared types
│   ├── App.tsx           # App component with routing
│   ├── main.tsx          # App entry point
│   └── index.css         # Global styles (Tailwind)
├── .env                  # Environment variables
├── vite.config.ts        # Vite configuration
└── package.json          # Dependencies
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend server running on http://localhost:3000

### Installation

```bash
# Install dependencies
npm install
```

### Environment Variables

Create a `.env` file:

```env
VITE_API_URL=http://localhost:3000/api
```

### Development

```bash
# Start development server
npm run dev

# Server will start at http://localhost:5173
```

### Build for Production

```bash
# Build optimized production bundle
npm run build

# Preview production build
npm run preview
```

## API Integration

The frontend communicates with the backend REST API using Axios. All API calls are centralized in the `src/api/` directory.

### Request Interceptors
- Automatically adds JWT token to Authorization header
- Handles CORS and content-type headers

### Response Interceptors
- Catches 401 errors and redirects to login
- Clears expired tokens automatically

## Authentication Flow

1. User logs in via `/login` or registers via `/register`
2. Backend returns JWT token + user data
3. Token stored in localStorage
4. AuthContext provides auth state to entire app
5. Protected routes check authentication before rendering
6. Admin routes check for admin role
7. Token auto-attached to all API requests
8. On logout, token cleared and user redirected

## Demo Credentials

### Admin Account
- Email: `admin@eventbooking.com`
- Password: `Admin@123`
- Access: Full admin dashboard

### Regular User
- Email: `user@eventbooking.com`
- Password: `User@123`
- Access: Browse and book events

## Routing

| Route | Component | Protection | Description |
|-------|-----------|------------|-------------|
| `/` | Home | Public | Landing page |
| `/login` | Login | Public | User login |
| `/register` | Register | Public | User registration |
| `/events` | Events | Public | Browse events |
| `/events/:id` | EventDetails | Public | Event details & booking |
| `/bookings` | Bookings | Protected | User's bookings |
| `/admin` | Admin | Admin Only | Admin dashboard |

## Key Features Implementation

### Race Condition Prevention
- Optimistic UI updates with rollback on failure
- Loading states prevent double-clicks
- Backend handles concurrent booking conflicts

### Form Validation
- Client-side validation for instant feedback
- Required field validation
- Password strength requirements
- Email format validation

### Error Handling
- User-friendly error messages
- Automatic retry for network failures
- Form-specific error display
- Global error boundary (via interceptors)

### Responsive Design
- Mobile-first approach
- Tailwind CSS utility classes
- Flexible grid layouts
- Touch-friendly buttons and inputs

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development Notes

### State Management
- Context API for global auth state
- Local component state for UI-specific data
- No external state management library needed

### Code Organization
- Separation of concerns (API, UI, state)
- TypeScript for type safety
- Consistent naming conventions
- Reusable components

### Performance
- Code splitting via React Router
- Lazy loading for routes (optional)
- Vite's fast HMR for development
- Optimized production builds

## Troubleshooting

### CORS Errors
Ensure backend is running and CORS is properly configured. Check `.env` file for correct API URL.

### Authentication Issues
Clear localStorage and try logging in again:
```javascript
localStorage.clear()
```

### Build Errors
Clear cache and reinstall dependencies:
```bash
rm -rf node_modules package-lock.json
npm install
```

## Future Enhancements

- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] Event recommendations
- [ ] Social sharing
- [ ] PWA support
- [ ] Dark mode
- [ ] Multi-language support
- [ ] Advanced analytics dashboard
