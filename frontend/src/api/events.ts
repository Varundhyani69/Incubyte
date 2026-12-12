import { apiClient } from './client';
import type { Event } from '../types';

export const eventsApi = {
  getAll: async (params?: { location?: string; date?: string }): Promise<Event[]> => {
    const { data } = await apiClient.get<Event[]>('/events', { params });
    return data;
  },

  search: async (query: string): Promise<Event[]> => {
    const { data } = await apiClient.get<Event[]>('/events/search', {
      params: { query },
    });
    return data;
  },

  getById: async (id: number): Promise<Event> => {
    const { data } = await apiClient.get<Event>(`/events/${id}`);
    return data;
  },

  create: async (eventData: Omit<Event, 'id' | 'createdAt' | 'updatedAt' | 'availableSeats'>): Promise<Event> => {
    const { data } = await apiClient.post<Event>('/events', eventData);
    return data;
  },

  update: async (id: number, eventData: Partial<Event>): Promise<Event> => {
    const { data } = await apiClient.put<Event>(`/events/${id}`, eventData);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/events/${id}`);
  },

  addSeats: async (id: number, additionalSeats: number): Promise<Event> => {
    const { data } = await apiClient.patch<Event>(`/events/${id}/add-seats`, {
      additionalSeats,
    });
    return data;
  },
};
