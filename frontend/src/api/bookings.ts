import { apiClient } from './client';
import type { Booking } from '../types';

export const bookingsApi = {
  book: async (eventId: number, numberOfSeats: number): Promise<Booking> => {
    const { data } = await apiClient.post<Booking>(`/events/${eventId}/bookings`, {
      numberOfSeats,
    });
    return data;
  },

  getUserBookings: async (): Promise<Booking[]> => {
    const { data } = await apiClient.get<Booking[]>('/bookings');
    return data;
  },

  cancel: async (bookingId: number): Promise<void> => {
    await apiClient.delete(`/bookings/${bookingId}`);
  },
};
