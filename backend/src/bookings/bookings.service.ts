import { Repository } from 'typeorm';
import { Booking, BookingStatus, Event, User } from '../database/entities';
import { AppDataSource } from '../config/database';

export class BookingsService {
  constructor(
    _bookingRepository: Repository<Booking>,
    _eventRepository: Repository<Event>,
  ) {}

  async bookTickets(userId: string, eventId: string, tickets: number): Promise<Booking> {
    // Validate ticket count
    if (tickets < 1) {
      throw new Error('Ticket count must be at least 1');
    }

    if (tickets > 10) {
      throw new Error('Cannot book more than 10 tickets per booking');
    }

    // Use query runner for transaction with pessimistic locking
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction('SERIALIZABLE'); // Highest isolation level

    try {
      // Verify user exists
      const user = await queryRunner.manager.findOne(User, { where: { id: userId } });
      if (!user) {
        throw new Error('User not found');
      }

      // Lock the event row for update (pessimistic write lock)
      // This prevents other transactions from reading or modifying until we're done
      const event = await queryRunner.manager.findOne(Event, {
        where: { id: eventId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!event) {
        throw new Error('Event not found');
      }

      // Check if event is in the past
      if (new Date(event.dateTime) < new Date()) {
        throw new Error('Cannot book tickets for past events');
      }

      // Prevent duplicate active booking for the same event
      const existingBooking = await queryRunner.manager.findOne(Booking, {
        where: { userId, eventId, status: BookingStatus.CONFIRMED },
      });
      if (existingBooking) {
        throw new Error('You already have an active booking for this event');
      }

      // Check if enough seats available
      if (event.seatsAvailable < tickets) {
        throw new Error('Not enough seats available');
      }

      // Calculate total price (using price at time of booking)
      const totalPrice = parseFloat(event.price.toString()) * tickets;

      // Decrease available seats
      event.seatsAvailable -= tickets;
      await queryRunner.manager.save(Event, event);

      // Create booking
      const booking = queryRunner.manager.create(Booking, {
        userId,
        eventId,
        tickets,
        totalPrice,
        status: BookingStatus.CONFIRMED,
        bookingDate: new Date(),
      });

      const savedBooking = await queryRunner.manager.save(Booking, booking);

      // Commit transaction
      await queryRunner.commitTransaction();

      return savedBooking;
    } catch (error) {
      // Rollback transaction on error
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Release query runner
      await queryRunner.release();
    }
  }

  async getUserBookings(userId: string): Promise<Booking[]> {
    const bookingRepository = AppDataSource.getRepository(Booking);

    return await bookingRepository.find({
      where: { userId },
      relations: { event: true },
      order: { createdAt: 'DESC' },
    });
  }

  async cancelBooking(bookingId: string, userId: string): Promise<Booking> {
    // Use query runner for transaction
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction('SERIALIZABLE');

    try {
      // Find booking without lock first
      const booking = await queryRunner.manager.findOne(Booking, {
        where: { id: bookingId },
      });

      if (!booking) {
        throw new Error('Booking not found');
      }

      // Verify ownership
      if (booking.userId !== userId) {
        throw new Error('Not authorized to cancel this booking');
      }

      // Check if already cancelled
      if (booking.status === BookingStatus.CANCELLED) {
        throw new Error('Booking is already cancelled');
      }

      // Lock and get the event
      const event = await queryRunner.manager.findOne(Event, {
        where: { id: booking.eventId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!event) {
        throw new Error('Event not found');
      }

      // Check if event is in the past
      if (new Date(event.dateTime) < new Date()) {
        throw new Error('Cannot cancel booking for past events');
      }

      // Return tickets to seats available
      event.seatsAvailable += booking.tickets;
      await queryRunner.manager.save(Event, event);

      // Update booking status
      booking.status = BookingStatus.CANCELLED;
      const updatedBooking = await queryRunner.manager.save(Booking, booking);

      // Commit transaction
      await queryRunner.commitTransaction();

      return updatedBooking;
    } catch (error) {
      // Rollback transaction on error
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Release query runner
      await queryRunner.release();
    }
  }
}
