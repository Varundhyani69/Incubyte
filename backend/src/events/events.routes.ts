import { Router } from 'express';
import { AppDataSource } from '../config/database';
import { Event, UserRole, Booking } from '../database/entities';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { BookingsService } from '../bookings/bookings.service';
import { BookingsController } from '../bookings/bookings.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Initialize dependencies
const eventRepository = AppDataSource.getRepository(Event);
const bookingRepository = AppDataSource.getRepository(Booking);
const eventsService = new EventsService(eventRepository);
const eventsController = new EventsController(eventsService);
const bookingsService = new BookingsService(bookingRepository, eventRepository);
const bookingsController = new BookingsController(bookingsService);

// Public routes
router.get('/', eventsController.findAll);
router.get('/search', eventsController.search);
router.get('/:id', eventsController.findOne);

// Protected routes (Admin only)
router.post(
  '/',
  authMiddleware.authenticate,
  authMiddleware.requireRole(UserRole.ADMIN),
  eventsController.create,
);

router.put(
  '/:id',
  authMiddleware.authenticate,
  authMiddleware.requireRole(UserRole.ADMIN),
  eventsController.update,
);

router.delete(
  '/:id',
  authMiddleware.authenticate,
  authMiddleware.requireRole(UserRole.ADMIN),
  eventsController.delete,
);

router.patch(
  '/:id/add-seats',
  authMiddleware.authenticate,
  authMiddleware.requireRole(UserRole.ADMIN),
  eventsController.addSeats,
);

// Booking route (authenticated users)
router.post('/:id/book', authMiddleware.authenticate, bookingsController.bookTickets);

export default router;
