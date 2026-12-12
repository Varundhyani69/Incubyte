import { AppDataSource } from '../../config/database';
import { BookingsService } from '../bookings.service';
import { Booking, BookingStatus, Event, EventCategory, User, UserRole } from '../../database/entities';
import { Repository } from 'typeorm';

describe('BookingsService - View and Cancel Bookings', () => {
  let bookingsService: BookingsService;
  let bookingRepository: Repository<Booking>;
  let eventRepository: Repository<Event>;
  let userRepository: Repository<User>;
  let testEvent: Event;
  let testUser: User;
  let user2: User;
  let testBooking: Booking;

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

    // Create test users
    testUser = userRepository.create({
      email: 'test@example.com',
      passwordHash: 'hashed',
      role: UserRole.USER,
    });
    testUser = await userRepository.save(testUser);

    user2 = userRepository.create({
      email: 'user2@example.com',
      passwordHash: 'hashed',
      role: UserRole.USER,
    });
    user2 = await userRepository.save(user2);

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

    // Create test booking
    testBooking = await bookingsService.bookTickets(testUser.id, testEvent.id, 2);
  });

  describe('getUserBookings', () => {
    it('should return user bookings only', async () => {
      // Create booking for user2
      await bookingsService.bookTickets(user2.id, testEvent.id, 3);

      const bookings = await bookingsService.getUserBookings(testUser.id);

      expect(bookings.length).toBe(1);
      expect(bookings[0].userId).toBe(testUser.id);
      expect(bookings[0].tickets).toBe(2);
    });

    it('should include event details in response', async () => {
      const bookings = await bookingsService.getUserBookings(testUser.id);

      expect(bookings[0].event).toBeDefined();
      expect(bookings[0].event.name).toBe('Test Event');
    });

    it('should include booking status', async () => {
      const bookings = await bookingsService.getUserBookings(testUser.id);

      expect(bookings[0].status).toBe(BookingStatus.CONFIRMED);
    });

    it('should return empty array if no bookings', async () => {
      const bookings = await bookingsService.getUserBookings(user2.id);

      expect(bookings).toEqual([]);
    });
  });

  describe('cancelBooking', () => {
    it('should cancel booking', async () => {
      const cancelled = await bookingsService.cancelBooking(testBooking.id, testUser.id);

      expect(cancelled.status).toBe(BookingStatus.CANCELLED);
    });

    it('should return tickets to seats_available', async () => {
      await bookingsService.cancelBooking(testBooking.id, testUser.id);

      const event = await eventRepository.findOne({ where: { id: testEvent.id } });
      expect(event?.seatsAvailable).toBe(100); // Back to original
    });

    it('should reject cancelling other user booking', async () => {
      await expect(
        bookingsService.cancelBooking(testBooking.id, user2.id),
      ).rejects.toThrow('Not authorized to cancel this booking');
    });

    it('should reject cancelling past event booking', async () => {
      // Create past event and booking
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

      // Manually create past booking (bypassing business logic for test)
      const pastBooking = bookingRepository.create({
        userId: testUser.id,
        eventId: pastEvent.id,
        tickets: 1,
        totalPrice: 30.00,
        status: BookingStatus.CONFIRMED,
      });
      await bookingRepository.save(pastBooking);

      await expect(
        bookingsService.cancelBooking(pastBooking.id, testUser.id),
      ).rejects.toThrow('Cannot cancel booking for past events');
    });

    it('should reject cancelling already cancelled booking', async () => {
      await bookingsService.cancelBooking(testBooking.id, testUser.id);

      await expect(
        bookingsService.cancelBooking(testBooking.id, testUser.id),
      ).rejects.toThrow('Booking is already cancelled');
    });

    it('should throw error if booking not found', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      await expect(
        bookingsService.cancelBooking(fakeId, testUser.id),
      ).rejects.toThrow('Booking not found');
    });
  });
});
