import { AppDataSource } from '../../config/database';
import { BookingsService } from '../bookings.service';
import { Booking, BookingStatus, Event, EventCategory, User, UserRole } from '../../database/entities';
import { Repository } from 'typeorm';

describe('BookingsService - Book Tickets', () => {
  let bookingsService: BookingsService;
  let bookingRepository: Repository<Booking>;
  let eventRepository: Repository<Event>;
  let userRepository: Repository<User>;
  let testEvent: Event;
  let testUser: User;

  beforeAll(async () => {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    bookingRepository = AppDataSource.getRepository(Booking);
    eventRepository = AppDataSource.getRepository(Event);
    userRepository = AppDataSource.getRepository(User);
    bookingsService = new BookingsService(bookingRepository, eventRepository);
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    await bookingRepository.query('TRUNCATE TABLE bookings CASCADE');
    await eventRepository.query('TRUNCATE TABLE events CASCADE');
    await userRepository.query('TRUNCATE TABLE users CASCADE');

    // Create test user
    testUser = userRepository.create({
      email: 'test@example.com',
      passwordHash: 'hashed',
      role: UserRole.USER,
    });
    testUser = await userRepository.save(testUser);

    // Create test event
    testEvent = eventRepository.create({
      eventCode: 'TEST2024',
      name: 'Test Event',
      venue: 'Test Venue',
      category: EventCategory.CONCERT,
      dateTime: new Date(Date.now() + 86400000), // Tomorrow
      price: 50.00,
      seatsAvailable: 100,
    });
    testEvent = await eventRepository.save(testEvent);
  });

  describe('bookTickets', () => {
    it('should book tickets successfully', async () => {
      const booking = await bookingsService.bookTickets(testUser.id, testEvent.id, 2);

      expect(booking).toBeDefined();
      expect(booking.userId).toBe(testUser.id);
      expect(booking.eventId).toBe(testEvent.id);
      expect(booking.tickets).toBe(2);
      expect(parseFloat(booking.totalPrice.toString())).toBe(100.00); // 50 * 2
      expect(booking.status).toBe(BookingStatus.CONFIRMED);
    });

    it('should decrease seats_available by ticket count', async () => {
      await bookingsService.bookTickets(testUser.id, testEvent.id, 3);

      const event = await eventRepository.findOne({ where: { id: testEvent.id } });
      expect(event?.seatsAvailable).toBe(97);
    });

    it('should store booking with correct total_price', async () => {
      const booking = await bookingsService.bookTickets(testUser.id, testEvent.id, 5);

      expect(parseFloat(booking.totalPrice.toString())).toBe(250.00);
    });

    it('should reject booking more tickets than available', async () => {
      // Create event with only 5 seats, try to book 6 (under the 10-ticket cap)
      const tinyEvent = eventRepository.create({
        eventCode: 'TINY2027',
        name: 'Tiny Event',
        venue: 'Tiny Venue',
        category: EventCategory.CONCERT,
        dateTime: new Date(Date.now() + 86400000),
        price: 50.00,
        seatsAvailable: 5,
      });
      await eventRepository.save(tinyEvent);

      await expect(
        bookingsService.bookTickets(testUser.id, tinyEvent.id, 6),
      ).rejects.toThrow('Not enough seats available');
    });

    it('should reject booking past events', async () => {
      // Create past event
      const pastEvent = eventRepository.create({
        eventCode: 'PAST2024',
        name: 'Past Event',
        venue: 'Past Venue',
        category: EventCategory.SPORTS,
        dateTime: new Date(Date.now() - 86400000), // Yesterday
        price: 30.00,
        seatsAvailable: 50,
      });
      await eventRepository.save(pastEvent);

      await expect(
        bookingsService.bookTickets(testUser.id, pastEvent.id, 1),
      ).rejects.toThrow('Cannot book tickets for past events');
    });

    it('should reject booking 0 tickets', async () => {
      await expect(
        bookingsService.bookTickets(testUser.id, testEvent.id, 0),
      ).rejects.toThrow('Ticket count must be at least 1');
    });

    it('should reject booking negative tickets', async () => {
      await expect(
        bookingsService.bookTickets(testUser.id, testEvent.id, -5),
      ).rejects.toThrow('Ticket count must be at least 1');
    });

    it('should reject booking more than 10 tickets', async () => {
      await expect(
        bookingsService.bookTickets(testUser.id, testEvent.id, 11),
      ).rejects.toThrow('Cannot book more than 10 tickets per booking');
    });

    it('should reject duplicate active booking for the same event', async () => {
      await bookingsService.bookTickets(testUser.id, testEvent.id, 1);
      await expect(
        bookingsService.bookTickets(testUser.id, testEvent.id, 1),
      ).rejects.toThrow('You already have an active booking for this event');
    });

    it('should reject unauthenticated users', async () => {
      const fakeUserId = '00000000-0000-0000-0000-000000000000';
      await expect(
        bookingsService.bookTickets(fakeUserId, testEvent.id, 2),
      ).rejects.toThrow('User not found');
    });

    it('should reject non-existent event', async () => {
      const fakeEventId = '00000000-0000-0000-0000-000000000000';
      await expect(
        bookingsService.bookTickets(testUser.id, fakeEventId, 2),
      ).rejects.toThrow('Event not found');
    });

    // CRITICAL: Race condition test
    it('RACE CONDITION: two concurrent bookings for last seat should allow only one', async () => {
      // Create event with only 1 seat
      const limitedEvent = eventRepository.create({
        eventCode: 'LIMITED2024',
        name: 'Limited Event',
        venue: 'Small Venue',
        category: EventCategory.CONCERT,
        dateTime: new Date(Date.now() + 86400000),
        price: 100.00,
        seatsAvailable: 1,
      });
      await eventRepository.save(limitedEvent);

      // Create second user
      const user2 = userRepository.create({
        email: 'user2@example.com',
        passwordHash: 'hashed',
        role: UserRole.USER,
      });
      await userRepository.save(user2);

      // Execute both bookings concurrently
      const results = await Promise.allSettled([
        bookingsService.bookTickets(testUser.id, limitedEvent.id, 1),
        bookingsService.bookTickets(user2.id, limitedEvent.id, 1),
      ]);

      // Exactly one should succeed, one should fail
      const successful = results.filter((r) => r.status === 'fulfilled').length;
      const failed = results.filter((r) => r.status === 'rejected').length;

      expect(successful).toBe(1);
      expect(failed).toBe(1);

      // Verify seats available is 0
      const event = await eventRepository.findOne({ where: { id: limitedEvent.id } });
      expect(event?.seatsAvailable).toBe(0);

      // Verify only 1 booking was created
      const bookings = await bookingRepository.find({ where: { eventId: limitedEvent.id } });
      expect(bookings.length).toBe(1);
    }, 10000); // Increase timeout for concurrent operations
  });
});
