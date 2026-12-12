import { Request, Response, NextFunction } from 'express';
import { BookingsService } from './bookings.service';

export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  bookTickets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { tickets } = req.body;
      const userId = req.user!.userId;
      const eventId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const booking = await this.bookingsService.bookTickets(userId, eventId, tickets);

      res.status(201).json({
        message: 'Tickets booked successfully',
        booking,
      });
    } catch (error) {
      next(error);
    }
  };

  getUserBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const bookings = await this.bookingsService.getUserBookings(userId);

      res.status(200).json({
        message: 'Bookings retrieved successfully',
        count: bookings.length,
        bookings,
      });
    } catch (error) {
      next(error);
    }
  };

  cancelBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.userId;
      const bookingId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

      const booking = await this.bookingsService.cancelBooking(bookingId, userId);

      res.status(200).json({
        message: 'Booking cancelled successfully',
        booking,
      });
    } catch (error) {
      next(error);
    }
  };
}
