import { Router } from 'express';
import { AppDataSource } from '../config/database';
import { Booking, Event } from '../database/entities';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Initialize dependencies
const bookingRepository = AppDataSource.getRepository(Booking);
const eventRepository = AppDataSource.getRepository(Event);
const bookingsService = new BookingsService(bookingRepository, eventRepository);
const bookingsController = new BookingsController(bookingsService);

// All routes require authentication
router.use(authMiddleware.authenticate);

// Get current user's bookings
router.get('/me', bookingsController.getUserBookings);

// Cancel a booking
router.post('/:id/cancel', bookingsController.cancelBooking);

export default router;
