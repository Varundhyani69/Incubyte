import { apiClient } from './client';
import type { Event } from '../types';

interface EventsResponse {
  message: string;
  count: number;
  events: Event[];
}

interface EventResponse {
  message: string;
  event: Event;
}

export interface AdminStats {
  totalEvents: number;
  totalUsers: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  cancellationRate: number;
  totalRevenue: number;
  revenueByCategory: Record<string, number>;
  topEvents: { name: string; tickets: number; revenue: number }[];
}

export const eventsApi = {
  getAll: async (params?: Record<string, string>): Promise<Event[]> => {
    const { data } = await apiClient.get<EventsResponse>('/events', { params });
    return data.events;
  },

  search: async (query: string): Promise<Event[]> => {
    const { data } = await apiClient.get<EventsResponse>('/events/search', {
      params: { name: query },
    });
    return data.events;
  },

  getById: async (id: string): Promise<Event> => {
    const { data } = await apiClient.get<EventResponse>(`/events/${id}`);
    return data.event;
  },

  create: async (eventData: Partial<Event>): Promise<Event> => {
    const { data } = await apiClient.post<EventResponse>('/events', eventData);
    return data.event;
  },

  update: async (id: string, eventData: Partial<Event>): Promise<Event> => {
    const { data } = await apiClient.put<EventResponse>(`/events/${id}`, eventData);
    return data.event;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/events/${id}`);
  },

  addSeats: async (id: string, additionalSeats: number): Promise<Event> => {
    const { data } = await apiClient.patch<EventResponse>(`/events/${id}/add-seats`, {
      seats: additionalSeats,
    });
    return data.event;
  },

  getAdminStats: async (): Promise<AdminStats> => {
    const { data } = await apiClient.get<{ stats: AdminStats }>('/admin/stats');
    return data.stats;
  },

  uploadImage: async (file: File): Promise<string> => {
    const form = new FormData();
    form.append('image', file);
    const { data } = await apiClient.post<{ url: string }>('/upload/event-image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.url;
  },
};
