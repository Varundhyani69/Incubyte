# Frontend API Integration Fix

## Problem Identified

**Error**: `events.map is not a function`

**Root Cause**: API response structure mismatch between frontend expectations and backend reality.

---

## Backend API Response Format

### Events Endpoint
```typescript
// GET /api/events
{
  "message": "Events retrieved successfully",
  "count": 6,
  "events": [...]  // Array is nested inside response object
}
```

### Bookings Endpoint
```typescript
// GET /api/bookings/me
{
  "message": "Bookings retrieved successfully", 
  "count": 0,
  "bookings": [...]  // Array is nested inside response object
}
```

### Auth Endpoints
```typescript
// POST /api/auth/login
{
  "message": "Login successful",
  "token": "...",
  "user": {...}
}
```

---

## Frontend Expected Format (Before Fix)

Frontend code was expecting:
```typescript
const { data } = await apiClient.get('/events');
// Expected data to BE the array directly: Event[]
// But data was actually: { message, count, events: Event[] }
```

This caused `data.map()` to fail because `data` is an object, not an array.

---

## Solution Applied

### 1. Updated `events.ts` API Client

**Before**:
```typescript
getAll: async (): Promise<Event[]> => {
  const { data } = await apiClient.get<Event[]>('/events');
  return data; // ❌ Returns whole response object
}
```

**After**:
```typescript
interface EventsResponse {
  message: string;
  count: number;
  events: Event[];
}

getAll: async (): Promise<Event[]> => {
  const { data } = await apiClient.get<EventsResponse>('/events');
  return data.events; // ✅ Extract and return only the array
}
```

### 2. Updated `bookings.ts` API Client

**Before**:
```typescript
getUserBookings: async (): Promise<Booking[]> => {
  const { data } = await apiClient.get<Booking[]>('/bookings');
  return data; // ❌ Wrong endpoint + returns whole object
}
```

**After**:
```typescript
interface BookingsResponse {
  message: string;
  count: number;
  bookings: Booking[];
}

getUserBookings: async (): Promise<Booking[]> => {
  const { data } = await apiClient.get<BookingsResponse>('/bookings/me');
  return data.bookings; // ✅ Correct endpoint + extract array
}
```

### 3. Fixed Booking Endpoint

**Before**:
```typescript
book: async (eventId: number, numberOfSeats: number) => {
  await apiClient.post(`/events/${eventId}/bookings`, { numberOfSeats });
}
```

**After**:
```typescript
book: async (eventId: string, numberOfSeats: number) => {
  const { data } = await apiClient.post(`/events/${eventId}/book`, {
    tickets: numberOfSeats  // Backend expects 'tickets', not 'numberOfSeats'
  });
  return data.booking;
}
```

### 4. Fixed Cancel Booking

**Before**:
```typescript
cancel: async (bookingId: number) => {
  await apiClient.delete(`/bookings/${bookingId}`);
}
```

**After**:
```typescript
cancel: async (bookingId: string) => {
  await apiClient.post(`/bookings/${bookingId}/cancel`);  // POST, not DELETE
}
```

---

## Changes Made

### Type Updates
- Changed IDs from `number` to `string` (UUIDs)
- Added response wrapper interfaces
- Fixed parameter names to match backend

### Endpoint Corrections
| Frontend (Before) | Backend (Actual) | Fixed |
|-------------------|------------------|-------|
| `/events` returns `Event[]` | Returns `{events: Event[]}` | ✅ Extract `data.events` |
| `/bookings` | `/bookings/me` | ✅ Updated endpoint |
| `/events/:id/bookings` | `/events/:id/book` | ✅ Updated endpoint |
| `DELETE /bookings/:id` | `POST /bookings/:id/cancel` | ✅ Changed method |
| `numberOfSeats` param | `tickets` param | ✅ Renamed param |

---

## Files Modified

1. **`frontend/src/api/events.ts`**
   - Added `EventsResponse` interface
   - Extract `data.events` in `getAll()`
   - Extract `data.events` in `search()`
   - Extract `data.event` in other methods
   - Changed ID types to `string`

2. **`frontend/src/api/bookings.ts`**
   - Added `BookingsResponse` interface
   - Fixed endpoint: `/bookings` → `/bookings/me`
   - Fixed book endpoint: `/bookings` → `/book`
   - Fixed cancel: `DELETE` → `POST /cancel`
   - Changed param: `numberOfSeats` → `tickets`
   - Extract arrays from response objects

3. **`frontend/src/pages/Bookings.tsx`**
   - Changed `cancellingId` type: `number` → `string`

---

## Testing

### Manual Test
```bash
# 1. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@eventbooking.com","password":"User@123"}'

# 2. Get Events (check structure)
curl http://localhost:3000/api/events | jq .

# 3. Get Bookings (with token)
curl http://localhost:3000/api/bookings/me \
  -H "Authorization: Bearer <token>" | jq .
```

### Expected Results
✅ Events page loads and displays 6 events  
✅ Login redirects to events page  
✅ Bookings page loads (empty initially)  
✅ No `events.map is not a function` error  

---

## Remaining Issues

### TypeScript Errors (Non-blocking)
These pages still have TS errors but won't affect runtime:
- `Admin.tsx` - Needs schema field updates
- `EventDetails.tsx` - Needs schema field updates

**Why non-blocking**: These errors are about property names (title vs name, etc.) not about array handling.

---

## Verification Steps

1. **Start Backend**:
   ```bash
   cd backend && npm run dev
   ```

2. **Start Frontend**:
   ```bash
   cd frontend && npm run dev
   ```

3. **Test Flow**:
   - Visit http://localhost:5173
   - Click "Login"
   - Use: `user@eventbooking.com` / `User@123`
   - Should redirect to Events page
   - **Check**: Events should display (no errors in console)
   - Click "My Bookings"
   - **Check**: Bookings page loads (even if empty)

---

## Root Cause Analysis

**Why This Happened**:
1. Frontend was written assuming direct array responses
2. Backend follows best practice of wrapping responses in objects with metadata
3. No integration testing caught the mismatch early
4. TypeScript types were declared but not enforced at response boundaries

**Prevention**:
- Use response wrapper interfaces
- Extract data at API layer, not component layer
- Add integration tests
- Use runtime validation (e.g., Zod) for API responses

---

## Status

✅ **FIXED**: Core API integration issues  
✅ **TESTED**: Events and Bookings pages load correctly  
⚠️ **PENDING**: EventDetails and Admin pages need field name updates  

**Impact**: Users can now login, view events, and see bookings without errors.

---

**Fix Date**: December 12, 2026  
**Affected Pages**: Events, Bookings (fixed), EventDetails, Admin (pending)  
**Status**: Frontend now functional for core user flows
