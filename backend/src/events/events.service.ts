import { Repository, Not } from 'typeorm';
import { Event } from '../database/entities';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { SearchEventDto } from './dto/search-event.dto';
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

    // Prevent creating events in the past
    if (new Date(validatedData.dateTime) < new Date()) {
      throw new Error('Cannot create an event in the past');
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
      ...(validatedData.imageUrl && { imageUrl: validatedData.imageUrl }),
    });

    // Save to database
    return await this.eventRepository.save(event);
  }

  async findAll(): Promise<Event[]> {
    return await this.eventRepository.find({
      order: {
        dateTime: 'ASC',
      },
    });
  }

  async findOne(id: string): Promise<Event> {
    const event = await this.eventRepository.findOne({ where: { id } });

    if (!event) {
      throw new Error('Event not found');
    }

    return event;
  }

  async search(filters: SearchEventDto | Record<string, unknown>): Promise<Event[]> {
    // Validate input using DTO
    const validatedFilters = await validateDto(SearchEventDto, filters);

    // Build query
    const queryBuilder = this.eventRepository.createQueryBuilder('event');

    // Filter by name (case-insensitive partial match)
    if (validatedFilters.name) {
      queryBuilder.andWhere('LOWER(event.name) LIKE LOWER(:name)', {
        name: `%${validatedFilters.name}%`,
      });
    }

    // Filter by venue (case-insensitive partial match)
    if (validatedFilters.venue) {
      queryBuilder.andWhere('LOWER(event.venue) LIKE LOWER(:venue)', {
        venue: `%${validatedFilters.venue}%`,
      });
    }

    // Filter by category
    if (validatedFilters.category) {
      queryBuilder.andWhere('event.category = :category', {
        category: validatedFilters.category,
      });
    }

    // Filter by date range
    if (validatedFilters.startDate) {
      queryBuilder.andWhere('event.dateTime >= :startDate', {
        startDate: validatedFilters.startDate,
      });
    }

    if (validatedFilters.endDate) {
      queryBuilder.andWhere('event.dateTime <= :endDate', {
        endDate: validatedFilters.endDate,
      });
    }

    // Filter by price range
    if (validatedFilters.minPrice !== undefined) {
      queryBuilder.andWhere('event.price >= :minPrice', {
        minPrice: validatedFilters.minPrice,
      });
    }

    if (validatedFilters.maxPrice !== undefined) {
      queryBuilder.andWhere('event.price <= :maxPrice', {
        maxPrice: validatedFilters.maxPrice,
      });
    }

    // Order by date
    queryBuilder.orderBy('event.dateTime', 'ASC');

    return await queryBuilder.getMany();
  }

  async update(id: string, data: UpdateEventDto | Record<string, unknown>): Promise<Event> {
    // Validate input using DTO
    const validatedData = await validateDto(UpdateEventDto, data);

    // Find existing event
    const event = await this.eventRepository.findOne({ where: { id } });

    if (!event) {
      throw new Error('Event not found');
    }

    // Check if event code is being changed and if it already exists
    if (validatedData.eventCode && validatedData.eventCode !== event.eventCode) {
      const existingEvent = await this.eventRepository.findOne({
        where: { eventCode: validatedData.eventCode, id: Not(id) },
      });

      if (existingEvent) {
        throw new Error('Event code already exists');
      }
    }

    // Update event
    Object.assign(event, validatedData);

    return await this.eventRepository.save(event);
  }

  async delete(id: string): Promise<void> {
    const event = await this.eventRepository.findOne({ where: { id } });

    if (!event) {
      throw new Error('Event not found');
    }

    await this.eventRepository.remove(event);
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    if (seats <= 0) {
      throw new Error('Seats to add must be positive');
    }

    const event = await this.eventRepository.findOne({ where: { id } });

    if (!event) {
      throw new Error('Event not found');
    }

    event.seatsAvailable += seats;

    return await this.eventRepository.save(event);
  }
}
