import { AppDataSource } from '../../config/database';
import { EventsService } from '../events.service';
import { Event, EventCategory } from '../../database/entities';
import { Repository } from 'typeorm';

describe('EventsService - List and Search Events', () => {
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
    
    // Seed test data
    await eventsService.create({
      eventCode: 'CONCERT2027',
      name: 'Summer Music Festival',
      venue: 'Central Park',
      category: EventCategory.CONCERT,
      dateTime: '2027-12-31T20:00:00.000Z',
      price: 99.99,
      seatsAvailable: 1000,
    });

    await eventsService.create({
      eventCode: 'SPORTS2027',
      name: 'Football Championship',
      venue: 'Stadium Arena',
      category: EventCategory.SPORTS,
      dateTime: '2027-11-15T18:00:00.000Z',
      price: 75.50,
      seatsAvailable: 5000,
    });

    await eventsService.create({
      eventCode: 'THEATRE2027',
      name: 'Shakespeare Night',
      venue: 'Royal Theatre',
      category: EventCategory.THEATRE,
      dateTime: '2027-10-20T19:30:00.000Z',
      price: 45.00,
      seatsAvailable: 300,
    });
  });

  describe('findAll', () => {
    it('should return all upcoming events', async () => {
      const events = await eventsService.findAll();

      expect(events).toBeDefined();
      expect(events.length).toBe(3);
      expect(events[0].eventCode).toBeDefined();
    });

    it('should return events sorted by date', async () => {
      const events = await eventsService.findAll();

      // Should be sorted by dateTime ascending (earliest first)
      expect(new Date(events[0].dateTime).getTime()).toBeLessThanOrEqual(
        new Date(events[1].dateTime).getTime(),
      );
    });
  });

  describe('search', () => {
    it('should filter by category', async () => {
      const events = await eventsService.search({ category: EventCategory.CONCERT });

      expect(events.length).toBe(1);
      expect(events[0].category).toBe(EventCategory.CONCERT);
    });

    it('should filter by name (partial match)', async () => {
      const events = await eventsService.search({ name: 'Music' });

      expect(events.length).toBe(1);
      expect(events[0].name).toContain('Music');
    });

    it('should filter by venue (partial match)', async () => {
      const events = await eventsService.search({ venue: 'Park' });

      expect(events.length).toBe(1);
      expect(events[0].venue).toContain('Park');
    });

    it('should filter by price range', async () => {
      const events = await eventsService.search({ minPrice: 50, maxPrice: 100 });

      expect(events.length).toBe(2);
      events.forEach((event) => {
        const price = parseFloat(event.price.toString());
        expect(price).toBeGreaterThanOrEqual(50);
        expect(price).toBeLessThanOrEqual(100);
      });
    });

    it('should filter by date range', async () => {
      const events = await eventsService.search({
        startDate: '2027-11-01T00:00:00.000Z',
        endDate: '2027-12-31T23:59:59.000Z',
      });

      expect(events.length).toBeGreaterThanOrEqual(1);
      expect(events.length).toBeLessThanOrEqual(2);
      // Verify all returned events are within range
      events.forEach((event) => {
        const eventDate = new Date(event.dateTime);
        expect(eventDate.getTime()).toBeGreaterThanOrEqual(
          new Date('2027-11-01T00:00:00.000Z').getTime(),
        );
        expect(eventDate.getTime()).toBeLessThanOrEqual(
          new Date('2027-12-31T23:59:59.000Z').getTime(),
        );
      });
    });

    it('should combine multiple filters', async () => {
      const events = await eventsService.search({
        category: EventCategory.SPORTS,
        minPrice: 50,
      });

      expect(events.length).toBe(1);
      expect(events[0].category).toBe(EventCategory.SPORTS);
      expect(parseFloat(events[0].price.toString())).toBeGreaterThanOrEqual(50);
    });

    it('should return empty array when no matches found', async () => {
      const events = await eventsService.search({ name: 'NonExistent' });

      expect(events).toEqual([]);
    });
  });
});
