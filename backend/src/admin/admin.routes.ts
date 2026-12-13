import { Router, Request, Response, NextFunction } from 'express';
import { AppDataSource } from '../config/database';
import { Booking, BookingStatus, Event, User, UserRole } from '../database/entities';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// All admin routes require admin role
router.use(authMiddleware.authenticate, authMiddleware.requireRole(UserRole.ADMIN));

router.get('/stats', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const bookingRepo = AppDataSource.getRepository(Booking);
    const eventRepo = AppDataSource.getRepository(Event);
    const userRepo = AppDataSource.getRepository(User);

    const [totalEvents, totalUsers] = await Promise.all([
      eventRepo.count(),
      userRepo.count({ where: { role: UserRole.USER } }),
    ]);

    const bookings = await bookingRepo.find({ relations: { event: true } });

    const confirmed = bookings.filter((b) => b.status === BookingStatus.CONFIRMED);
    const cancelled = bookings.filter((b) => b.status === BookingStatus.CANCELLED);

    const totalRevenue = confirmed.reduce(
      (sum, b) => sum + parseFloat(b.totalPrice.toString()),
      0,
    );

    // Revenue by category
    const revenueByCategory: Record<string, number> = {};
    for (const b of confirmed) {
      if (b.event) {
        revenueByCategory[b.event.category] =
          (revenueByCategory[b.event.category] ?? 0) + parseFloat(b.totalPrice.toString());
      }
    }

    // Top 5 events by ticket count
    const ticketsByEvent: Record<string, { name: string; tickets: number; revenue: number }> = {};
    for (const b of confirmed) {
      if (b.event) {
        if (!ticketsByEvent[b.eventId]) {
          ticketsByEvent[b.eventId] = { name: b.event.name, tickets: 0, revenue: 0 };
        }
        ticketsByEvent[b.eventId].tickets += b.tickets;
        ticketsByEvent[b.eventId].revenue += parseFloat(b.totalPrice.toString());
      }
    }
    const topEvents = Object.values(ticketsByEvent)
      .sort((a, b) => b.tickets - a.tickets)
      .slice(0, 5);

    res.json({
      message: 'Stats retrieved successfully',
      stats: {
        totalEvents,
        totalUsers,
        totalBookings: bookings.length,
        confirmedBookings: confirmed.length,
        cancelledBookings: cancelled.length,
        cancellationRate:
          bookings.length > 0
            ? Math.round((cancelled.length / bookings.length) * 100)
            : 0,
        totalRevenue: parseFloat(totalRevenue.toFixed(2)),
        revenueByCategory,
        topEvents,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
