export interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'user';
}

export interface Event {
  id: number;
  title: string;
  description: string;
  location: string;
  date: string;
  availableSeats: number;
  totalSeats: number;
  price: number;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: number;
  userId: number;
  eventId: number;
  numberOfSeats: number;
  totalAmount: number;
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
