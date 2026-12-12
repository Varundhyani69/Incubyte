import { Request, Response, NextFunction } from 'express';
import { EventsService } from './events.service';

export class EventsController {
  constructor(private eventsService: EventsService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const event = await this.eventsService.create(req.body);

      res.status(201).json({
        message: 'Event created successfully',
        event,
      });
    } catch (error) {
      next(error);
    }
  };

  findAll = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const events = await this.eventsService.findAll();

      res.status(200).json({
        message: 'Events retrieved successfully',
        count: events.length,
        events,
      });
    } catch (error) {
      next(error);
    }
  };

  findOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const event = await this.eventsService.findOne(id);

      res.status(200).json({
        message: 'Event retrieved successfully',
        event,
      });
    } catch (error) {
      next(error);
    }
  };

  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const events = await this.eventsService.search(req.query);

      res.status(200).json({
        message: 'Search completed successfully',
        count: events.length,
        events,
      });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const event = await this.eventsService.update(id, req.body);

      res.status(200).json({
        message: 'Event updated successfully',
        event,
      });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      await this.eventsService.delete(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  addSeats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { seats } = req.body;
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const event = await this.eventsService.addSeats(id, seats);

      res.status(200).json({
        message: 'Seats added successfully',
        event,
      });
    } catch (error) {
      next(error);
    }
  };
}
