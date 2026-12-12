import { IsString, IsEnum, IsNumber, IsDateString, Min, MinLength, IsOptional } from 'class-validator';
import { EventCategory } from '../../database/entities';

export class UpdateEventDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  eventCode?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  venue?: string;

  @IsOptional()
  @IsEnum(EventCategory)
  category?: EventCategory;

  @IsOptional()
  @IsDateString()
  dateTime?: Date;

  @IsOptional()
  @IsNumber()
  @Min(0.01)
  price?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  seatsAvailable?: number;
}
