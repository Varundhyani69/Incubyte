import { Router, Request, Response } from 'express';
import { AppDataSource } from '../../config/database';
import { User, UserRole, Event, EventCategory } from '../entities';
import bcrypt from 'bcrypt';

const router = Router();

/**
 * Seed database with initial data
 * POST /api/seed
 * 
 * This is a one-time setup endpoint for production deployment
 * Should be called once after initial deployment
 */
router.post('/seed', async (_req: Request, res: Response) => {
  try {
    const userRepository = AppDataSource.getRepository(User);
    const eventRepository = AppDataSource.getRepository(Event);

    // Check if already seeded
    const existingAdmin = await userRepository.findOne({
      where: { email: 'admin@eventbooking.com' }
    });

    if (existingAdmin) {
      res.status(200).json({
        message: 'Database already seeded',
        note: 'Admin user already exists'
      });
      return;
    }

    // Create admin user
    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const admin = userRepository.create({
      email: 'admin@eventbooking.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    });
    await userRepository.save(admin);

    // Create regular test users
    const user1Password = await bcrypt.hash('User@123', 10);
    const user1 = userRepository.create({
      email: 'user@eventbooking.com',
      passwordHash: user1Password,
      role: UserRole.USER,
    });
    await userRepository.save(user1);

    const user2Password = await bcrypt.hash('User@456', 10);
    const user2 = userRepository.create({
      email: 'john@example.com',
      passwordHash: user2Password,
      role: UserRole.USER,
    });
    await userRepository.save(user2);

    // Create sample events
    const events = [
      {
        eventCode: 'CONCERT2024',
        name: 'Summer Music Festival 2024',
        venue: 'Central Park Amphitheater',
        category: EventCategory.CONCERT,
        dateTime: new Date('2025-07-15T19:00:00'),
        price: 99.99,
        seatsAvailable: 5000,
      },
      {
        eventCode: 'FOOTBALL2024',
        name: 'Championship Finals',
        venue: 'National Stadium',
        category: EventCategory.SPORTS,
        dateTime: new Date('2025-08-20T18:00:00'),
        price: 150.00,
        seatsAvailable: 50000,
      },
      {
        eventCode: 'TECH2024',
        name: 'Technology Conference 2024',
        venue: 'Convention Center',
        category: EventCategory.CONFERENCE,
        dateTime: new Date('2025-09-10T09:00:00'),
        price: 299.00,
        seatsAvailable: 2000,
      },
      {
        eventCode: 'HAMLET2024',
        name: 'Hamlet - Shakespeare Live',
        venue: 'Royal Theatre',
        category: EventCategory.THEATRE,
        dateTime: new Date('2025-10-05T20:00:00'),
        price: 75.50,
        seatsAvailable: 500,
      },
      {
        eventCode: 'JAZZ2024',
        name: 'International Jazz Night',
        venue: 'Blue Note Club',
        category: EventCategory.CONCERT,
        dateTime: new Date('2025-11-12T21:00:00'),
        price: 45.00,
        seatsAvailable: 300,
      },
      {
        eventCode: 'STARTUP2024',
        name: 'Startup Summit 2024',
        venue: 'Innovation Hub',
        category: EventCategory.CONFERENCE,
        dateTime: new Date('2025-12-01T10:00:00'),
        price: 199.00,
        seatsAvailable: 1000,
      },
    ];

    for (const eventData of events) {
      const event = eventRepository.create(eventData);
      await eventRepository.save(event);
    }

    res.status(200).json({
      success: true,
      message: 'Database seeded successfully!',
      data: {
        users: {
          admin: 'admin@eventbooking.com / Admin@123',
          testUsers: [
            'user@eventbooking.com / User@123',
            'john@example.com / User@456'
          ]
        },
        events: events.length,
        note: 'You can now login with the admin or test user credentials'
      }
    });

  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to seed database',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;
