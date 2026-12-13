export interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

export interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: 'concert' | 'conference' | 'sports' | 'theatre';
  dateTime: string;
  price: string | number;
  seatsAvailable: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: string | number;
  status: 'confirmed' | 'cancelled';
  bookingDate: string;
  event?: Event;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ErrorResponse {
  error: string;
  message?: string;
}
