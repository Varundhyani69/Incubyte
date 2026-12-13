import { IsString, IsEnum, IsNumber, IsDateString, Min, MinLength, IsOptional, IsUrl } from 'class-validator';
import { EventCategory } from '../../database/entities';

export class CreateEventDto {
  @IsString()
  @MinLength(1, { message: 'Event code is required' })
  eventCode!: string;

  @IsString()
  @MinLength(1, { message: 'Event name is required' })
  name!: string;

  @IsString()
  @MinLength(1, { message: 'Venue is required' })
  venue!: string;

  @IsEnum(EventCategory, { message: 'Invalid category' })
  category!: EventCategory;

  @IsDateString({}, { message: 'Invalid date format' })
  dateTime!: Date;

  @IsNumber()
  @Min(0.01, { message: 'Price must be positive' })
  price!: number;

  @IsNumber()
  @Min(1, { message: 'Seats available must be positive' })
  seatsAvailable!: number;

  @IsOptional()
  @IsUrl({}, { message: 'imageUrl must be a valid URL' })
  imageUrl?: string;
}
