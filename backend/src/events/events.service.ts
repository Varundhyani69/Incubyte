import { Repository } from 'typeorm';
import { Event } from '../database/entities';
import { CreateEventDto } from './dto/create-event.dto';
import { validateDto } from '../utils/validator';

export class EventsService {
  constructor(private eventRepository: Repository<Event>) {}

  async create(data: CreateEventDto | Record<string, unknown>): Promise<Event> {
    // Validate input using DTO
    const validatedData = await validateDto(CreateEventDto, data);

    // Additional validation
    if (validatedData.price <= 0) {
      throw new Error('Price must be positive');
    }

    if (validatedData.seatsAvailable <= 0) {
      throw new Error('Seats available must be positive');
    }

    // Check if event code already exists
    const existingEvent = await this.eventRepository.findOne({
      where: { eventCode: validatedData.eventCode },
    });

    if (existingEvent) {
      throw new Error('Event code already exists');
    }

    // Create new event
    const event = this.eventRepository.create({
      eventCode: validatedData.eventCode,
      name: validatedData.name,
      venue: validatedData.venue,
      category: validatedData.category,
      dateTime: validatedData.dateTime,
      price: validatedData.price,
      seatsAvailable: validatedData.seatsAvailable,
    });

    // Save to database
    return await this.eventRepository.save(event);
  }
}
