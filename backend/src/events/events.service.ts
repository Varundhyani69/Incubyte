import { Repository } from 'typeorm';
import { Event } from '../database/entities';
import { CreateEventDto } from './dto/create-event.dto';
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

  async findAll(): Promise<Event[]> {
    return await this.eventRepository.find({
      order: {
        dateTime: 'ASC',
      },
    });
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
}
