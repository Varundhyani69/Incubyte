import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Check,
} from 'typeorm';
import { Booking } from './booking.entity';

export enum EventCategory {
  CONCERT = 'concert',
  CONFERENCE = 'conference',
  SPORTS = 'sports',
  THEATRE = 'theatre',
}

@Entity('events')
@Check('"seats_available" >= 0')
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'event_code', unique: true })
  eventCode!: string;

  @Column()
  name!: string;

  @Column()
  venue!: string;

  @Column({
    type: 'enum',
    enum: EventCategory,
  })
  category!: EventCategory;

  @Column({ name: 'date_time', type: 'timestamp' })
  dateTime!: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: number;

  @Column({ name: 'seats_available', type: 'integer' })
  seatsAvailable!: number;

  @Column({ name: 'image_url', nullable: true, type: 'text' })
  imageUrl?: string;

  @OneToMany(() => Booking, (booking) => booking.event)
  bookings!: Booking[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
