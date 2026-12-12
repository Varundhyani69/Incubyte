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

export const eventsApi = {
  getAll: async (params?: { location?: string; date?: string }): Promise<Event[]> => {
    const { data } = await apiClient.get<EventsResponse>('/events', { params });
    return data.events; // Extract events array from response
  },

  search: async (query: string): Promise<Event[]> => {
    const { data } = await apiClient.get<EventsResponse>('/events/search', {
      params: { query },
    });
    return data.events; // Extract events array from response
  },

  getById: async (id: string): Promise<Event> => {
    const { data } = await apiClient.get<EventResponse>(`/events/${id}`);
    return data.event; // Extract event from response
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
      seats: additionalSeats, // Backend expects 'seats' not 'additionalSeats'
    });
    return data.event;
  },
};
