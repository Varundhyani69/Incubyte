import { Router } from 'express';
import { AppDataSource } from '../config/database';
import { Event, UserRole } from '../database/entities';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Initialize dependencies
const eventRepository = AppDataSource.getRepository(Event);
const eventsService = new EventsService(eventRepository);
const eventsController = new EventsController(eventsService);

// Public routes
router.get('/', eventsController.findAll);
router.get('/search', eventsController.search);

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

router.post(
  '/:id/add-seats',
  authMiddleware.authenticate,
  authMiddleware.requireRole(UserRole.ADMIN),
  eventsController.addSeats,
);

export default router;
