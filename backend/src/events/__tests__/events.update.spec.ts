import { AppDataSource } from '../../config/database';
import { EventsService } from '../events.service';
import { Event, EventCategory } from '../../database/entities';
import { Repository } from 'typeorm';

describe('EventsService - Update, Delete, Add Seats', () => {
  let eventsService: EventsService;
  let eventRepository: Repository<Event>;
  let testEvent: Event;

  beforeAll(async () => {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    eventRepository = AppDataSource.getRepository(Event);
    eventsService = new EventsService(eventRepository);
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    await eventRepository.query('TRUNCATE TABLE events CASCADE');
    
    testEvent = await eventsService.create({
      eventCode: 'TEST2027',
      name: 'Test Event',
      venue: 'Test Venue',
      category: EventCategory.CONCERT,
      dateTime: '2027-12-31T20:00:00.000Z',
      price: 50.00,
      seatsAvailable: 100,
    });
  });

  describe('update', () => {
    it('should update event details', async () => {
      const updated = await eventsService.update(testEvent.id, {
        name: 'Updated Event',
        price: 75.00,
      });

      expect(updated.name).toBe('Updated Event');
      expect(parseFloat(updated.price.toString())).toBe(75.00);
      expect(updated.eventCode).toBe('TEST2027'); // Unchanged
    });

    it('should reject duplicate event code on update', async () => {
      await eventsService.create({
        eventCode: 'ANOTHER2027',
        name: 'Another Event',
        venue: 'Another Venue',
        category: EventCategory.SPORTS,
        dateTime: '2027-11-15T18:00:00.000Z',
        price: 60.00,
        seatsAvailable: 200,
      });

      await expect(
        eventsService.update(testEvent.id, { eventCode: 'ANOTHER2027' }),
      ).rejects.toThrow('Event code already exists');
    });

    it('should throw error if event not found', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      await expect(
        eventsService.update(fakeId, { name: 'Test' }),
      ).rejects.toThrow('Event not found');
    });
  });

  describe('delete', () => {
    it('should delete event', async () => {
      await eventsService.delete(testEvent.id);

      const events = await eventsService.findAll();
      expect(events.length).toBe(0);
    });

    it('should throw error if event not found', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      await expect(eventsService.delete(fakeId)).rejects.toThrow('Event not found');
    });
  });

  describe('addSeats', () => {
    it('should add seats to event', async () => {
      const updated = await eventsService.addSeats(testEvent.id, 50);

      expect(updated.seatsAvailable).toBe(150);
    });

    it('should validate positive seat count', async () => {
      await expect(eventsService.addSeats(testEvent.id, -10)).rejects.toThrow(
        'Seats to add must be positive',
      );
    });

    it('should validate seat count is at least 1', async () => {
      await expect(eventsService.addSeats(testEvent.id, 0)).rejects.toThrow(
        'Seats to add must be positive',
      );
    });

    it('should throw error if event not found', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      await expect(eventsService.addSeats(fakeId, 50)).rejects.toThrow(
        'Event not found',
      );
    });
  });
});
