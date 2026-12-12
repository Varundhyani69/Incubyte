import { apiClient } from './client';
import type { Booking } from '../types';

interface BookingsResponse {
  message: string;
  count: number;
  bookings: Booking[];
}

interface BookingResponse {
  message: string;
  booking: Booking;
}

export const bookingsApi = {
  book: async (eventId: string, numberOfSeats: number): Promise<Booking> => {
    const { data } = await apiClient.post<BookingResponse>(`/events/${eventId}/book`, {
      tickets: numberOfSeats, // Backend expects 'tickets', not 'numberOfSeats'
    });
    return data.booking;
  },

  getUserBookings: async (): Promise<Booking[]> => {
    const { data } = await apiClient.get<BookingsResponse>('/bookings/me');
    return data.bookings; // Extract bookings array from response
  },

  cancel: async (bookingId: string): Promise<void> => {
    await apiClient.post(`/bookings/${bookingId}/cancel`);
  },
};
