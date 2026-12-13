import { AppDataSource } from '../../config/database';
import { EventsService } from '../events.service';
import { Event, EventCategory } from '../../database/entities';
import { Repository } from 'typeorm';

describe('EventsService - Create Event', () => {
  let eventsService: EventsService;
  let eventRepository: Repository<Event>;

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
  });

  describe('create', () => {
    it('should create event with valid data', async () => {
      const eventData = {
        eventCode: 'CONCERT2027',
        name: 'Summer Music Festival',
        venue: 'Central Park',
        category: EventCategory.CONCERT,
        dateTime: '2027-12-31T20:00:00.000Z',
        price: 99.99,
        seatsAvailable: 1000,
      };

      const event = await eventsService.create(eventData);

      expect(event).toBeDefined();
      expect(event.id).toBeDefined();
      expect(event.eventCode).toBe('CONCERT2027');
      expect(event.name).toBe('Summer Music Festival');
      expect(event.venue).toBe('Central Park');
      expect(event.category).toBe(EventCategory.CONCERT);
      expect(event.price).toBe(99.99);
      expect(event.seatsAvailable).toBe(1000);
    });

    it('should reject duplicate event code', async () => {
      const eventData = {
        eventCode: 'CONCERT2027',
        name: 'Summer Music Festival',
        venue: 'Central Park',
        category: EventCategory.CONCERT,
        dateTime: '2027-12-31T20:00:00.000Z',
        price: 99.99,
        seatsAvailable: 1000,
      };

      await eventsService.create(eventData);

      await expect(eventsService.create(eventData)).rejects.toThrow('Event code already exists');
    });

    it('should validate required fields', async () => {
      const invalidData = {
        eventCode: '',
        name: '',
        venue: '',
        category: EventCategory.CONCERT,
        dateTime: '2027-12-31T20:00:00.000Z',
        price: 0,
        seatsAvailable: 0,
      };

      await expect(eventsService.create(invalidData)).rejects.toThrow();
    });

    it('should reject negative price', async () => {
      const eventData = {
        eventCode: 'CONCERT2027',
        name: 'Summer Music Festival',
        venue: 'Central Park',
        category: EventCategory.CONCERT,
        dateTime: '2027-12-31T20:00:00.000Z',
        price: -10,
        seatsAvailable: 1000,
      };

      await expect(eventsService.create(eventData)).rejects.toThrow('Price must be positive');
    });

    it('should reject negative or zero seats', async () => {
      const eventData = {
        eventCode: 'CONCERT2027',
        name: 'Summer Music Festival',
        venue: 'Central Park',
        category: EventCategory.CONCERT,
        dateTime: '2027-12-31T20:00:00.000Z',
        price: 99.99,
        seatsAvailable: -10,
      };

      await expect(eventsService.create(eventData)).rejects.toThrow(
        'Seats available must be positive',
      );
    });

    it('should reject creating an event in the past', async () => {
      const eventData = {
        eventCode: 'PAST2024',
        name: 'Past Event',
        venue: 'Somewhere',
        category: EventCategory.CONCERT,
        dateTime: '2024-01-01T00:00:00.000Z',
        price: 10,
        seatsAvailable: 100,
      };
      await expect(eventsService.create(eventData)).rejects.toThrow(
        'Cannot create an event in the past',
      );
    });
  });
});
