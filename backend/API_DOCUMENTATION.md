# Event Ticket Booking System - API Documentation

Base URL: `http://localhost:3000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## 🔐 Authentication Endpoints

### Register User
**POST** `/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "user"
  }
}
```

**Errors:**
- `400` - Validation error (invalid email, password too short)
- `409` - Email already exists

---

### Login
**POST** `/auth/login`

Login and receive JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "user"
  }
}
```

**Errors:**
- `400` - Validation error
- `401` - Invalid credentials

---

## 🎫 Events Endpoints

### List All Events
**GET** `/events`

Get all upcoming events (public, no auth required).

**Response:** `200 OK`
```json
{
  "message": "Events retrieved successfully",
  "count": 6,
  "events": [
    {
      "id": "uuid",
      "eventCode": "CONCERT2024",
      "name": "Summer Music Festival",
      "venue": "Central Park",
      "category": "concert",
      "dateTime": "2024-12-31T20:00:00.000Z",
      "price": "99.99",
      "seatsAvailable": 1000,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### Search Events
**GET** `/events/search`

Search events with filters (public, no auth required).

**Query Parameters:**
- `name` - Partial match on event name
- `venue` - Partial match on venue
- `category` - Exact match (concert, conference, sports, theatre)
- `startDate` - ISO date string (events after this date)
- `endDate` - ISO date string (events before this date)
- `minPrice` - Minimum price
- `maxPrice` - Maximum price

**Example:**
```
GET /events/search?category=concert&minPrice=50&maxPrice=150
```

**Response:** `200 OK`
```json
{
  "message": "Search completed successfully",
  "count": 2,
  "events": [...]
}
```

---

### Create Event
**POST** `/events` 🔒 **Admin Only**

Create a new event.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "eventCode": "CONCERT2024",
  "name": "Summer Music Festival",
  "venue": "Central Park",
  "category": "concert",
  "dateTime": "2024-12-31T20:00:00.000Z",
  "price": 99.99,
  "seatsAvailable": 1000
}
```

**Response:** `201 Created`
```json
{
  "message": "Event created successfully",
  "event": {...}
}
```

**Errors:**
- `400` - Validation error
- `401` - Not authenticated
- `403` - Not admin
- `409` - Event code already exists

---

### Update Event
**PUT** `/events/:id` 🔒 **Admin Only**

Update event details.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Event Name",
  "price": 120.00,
  "seatsAvailable": 1500
}
```

**Response:** `200 OK`
```json
{
  "message": "Event updated successfully",
  "event": {...}
}
```

**Errors:**
- `400` - Validation error
- `401` - Not authenticated
- `403` - Not admin
- `404` - Event not found
- `409` - Duplicate event code

---

### Delete Event
**DELETE** `/events/:id` 🔒 **Admin Only**

Delete an event.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response:** `204 No Content`

**Errors:**
- `401` - Not authenticated
- `403` - Not admin
- `404` - Event not found

---

### Add Seats to Event
**POST** `/events/:id/add-seats` 🔒 **Admin Only**

Add additional seats to an event.

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Request Body:**
```json
{
  "seats": 500
}
```

**Response:** `200 OK`
```json
{
  "message": "Seats added successfully",
  "event": {
    "id": "uuid",
    "seatsAvailable": 1500
    ...
  }
}
```

**Errors:**
- `400` - Validation error (seats must be positive)
- `401` - Not authenticated
- `403` - Not admin
- `404` - Event not found

---

## 🎟️ Booking Endpoints

### Book Tickets
**POST** `/events/:id/book` 🔒 **Authenticated**

Book tickets for an event.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "tickets": 2
}
```

**Response:** `201 Created`
```json
{
  "message": "Tickets booked successfully",
  "booking": {
    "id": "uuid",
    "userId": "uuid",
    "eventId": "uuid",
    "tickets": 2,
    "totalPrice": "99.98",
    "status": "confirmed",
    "bookingDate": "2024-01-15T10:30:00.000Z"
  }
}
```

**Business Rules:**
- Tickets must be at least 1
- Cannot exceed seats available
- Cannot book past events
- Uses **pessimistic locking** to prevent race conditions

**Errors:**
- `400` - Validation error, not enough seats, or past event
- `401` - Not authenticated
- `404` - Event not found

---

### Get My Bookings
**GET** `/bookings/me` 🔒 **Authenticated**

Get all bookings for the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "message": "Bookings retrieved successfully",
  "count": 3,
  "bookings": [
    {
      "id": "uuid",
      "userId": "uuid",
      "eventId": "uuid",
      "tickets": 2,
      "totalPrice": "99.98",
      "status": "confirmed",
      "bookingDate": "2024-01-15T10:30:00.000Z",
      "event": {
        "name": "Summer Music Festival",
        "venue": "Central Park",
        "dateTime": "2024-12-31T20:00:00.000Z"
      }
    }
  ]
}
```

---

### Cancel Booking
**POST** `/bookings/:id/cancel` 🔒 **Authenticated**

Cancel a booking (only by the user who made it).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "message": "Booking cancelled successfully",
  "booking": {
    "id": "uuid",
    "status": "cancelled",
    ...
  }
}
```

**Business Rules:**
- Only the user who made the booking can cancel it
- Cannot cancel past event bookings
- Cannot cancel already cancelled bookings
- Returns tickets to seats available

**Errors:**
- `400` - Cannot cancel (past event or already cancelled)
- `401` - Not authenticated
- `403` - Not your booking
- `404` - Booking not found

---

## Error Response Format

All errors follow a consistent format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message"
  }
}
```

**Common Error Codes:**
- `VALIDATION_ERROR` (400) - Input validation failed
- `BAD_REQUEST` (400) - Business rule violation
- `UNAUTHORIZED` (401) - Not authenticated
- `INVALID_CREDENTIALS` (401) - Wrong email/password
- `TOKEN_EXPIRED` (401) - JWT token expired
- `INVALID_TOKEN` (401) - Malformed JWT token
- `FORBIDDEN` (403) - Insufficient permissions
- `NOT_FOUND` (404) - Resource not found
- `EMAIL_EXISTS` (409) - Email already registered
- `EVENT_CODE_EXISTS` (409) - Event code duplicate
- `INTERNAL_SERVER_ERROR` (500) - Server error

---

## Rate Limiting

API is rate-limited to **100 requests per 15 minutes** per IP address.

Exceeding this limit returns:
```
429 Too Many Requests
```

---

## Event Categories

Valid event categories:
- `concert`
- `conference`
- `sports`
- `theatre`

---

## User Roles

- `user` - Regular user (can book and cancel own bookings)
- `admin` - Administrator (can manage events)

---

## Testing the API

### Using cURL

**Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test@123"}'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test@123"}'
```

**List Events:**
```bash
curl http://localhost:3000/api/events
```

**Book Tickets:**
```bash
curl -X POST http://localhost:3000/api/events/<event-id>/book \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{"tickets":2}'
```

---

## Database Seed Credentials

After running `npm run seed`, use these test accounts:

**Admin:**
- Email: `admin@eventbooking.com`
- Password: `Admin@123`

**Test Users:**
- Email: `user@eventbooking.com` / Password: `User@123`
- Email: `john@example.com` / Password: `User@456`
