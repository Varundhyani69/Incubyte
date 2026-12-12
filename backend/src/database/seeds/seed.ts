import 'reflect-metadata';
import dotenv from 'dotenv';
import { AppDataSource } from '../../config/database';
import { User, UserRole, Event, EventCategory } from '../entities';
import bcrypt from 'bcrypt';

dotenv.config();

async function seed() {
  try {
    // Initialize database connection
    await AppDataSource.initialize();
    console.log('✓ Database connected');

    const userRepository = AppDataSource.getRepository(User);
    const eventRepository = AppDataSource.getRepository(Event);

    // Clear existing data
    await eventRepository.query('TRUNCATE TABLE events CASCADE');
    await userRepository.query('TRUNCATE TABLE users CASCADE');
    console.log('✓ Existing data cleared');

    // Create admin user
    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const admin = userRepository.create({
      email: 'admin@eventbooking.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    });
    await userRepository.save(admin);
    console.log('✓ Admin user created');
    console.log('  Email: admin@eventbooking.com');
    console.log('  Password: Admin@123');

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
    console.log('✓ Test users created');

    // Create sample events
    const events = [
      {
        eventCode: 'CONCERT2024',
        name: 'Summer Music Festival 2024',
        venue: 'Central Park Amphitheater',
        category: EventCategory.CONCERT,
        dateTime: new Date('2024-07-15T19:00:00'),
        price: 99.99,
        seatsAvailable: 5000,
      },
      {
        eventCode: 'FOOTBALL2024',
        name: 'Championship Finals',
        venue: 'National Stadium',
        category: EventCategory.SPORTS,
        dateTime: new Date('2024-08-20T18:00:00'),
        price: 150.00,
        seatsAvailable: 50000,
      },
      {
        eventCode: 'TECH2024',
        name: 'Technology Conference 2024',
        venue: 'Convention Center',
        category: EventCategory.CONFERENCE,
        dateTime: new Date('2024-09-10T09:00:00'),
        price: 299.00,
        seatsAvailable: 2000,
      },
      {
        eventCode: 'HAMLET2024',
        name: 'Hamlet - Shakespeare Live',
        venue: 'Royal Theatre',
        category: EventCategory.THEATRE,
        dateTime: new Date('2024-10-05T20:00:00'),
        price: 75.50,
        seatsAvailable: 500,
      },
      {
        eventCode: 'JAZZ2024',
        name: 'International Jazz Night',
        venue: 'Blue Note Club',
        category: EventCategory.CONCERT,
        dateTime: new Date('2024-11-12T21:00:00'),
        price: 45.00,
        seatsAvailable: 300,
      },
      {
        eventCode: 'STARTUP2024',
        name: 'Startup Summit 2024',
        venue: 'Innovation Hub',
        category: EventCategory.CONFERENCE,
        dateTime: new Date('2024-12-01T10:00:00'),
        price: 199.00,
        seatsAvailable: 1000,
      },
    ];

    for (const eventData of events) {
      const event = eventRepository.create(eventData);
      await eventRepository.save(event);
    }
    console.log(`✓ ${events.length} sample events created`);

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('='.repeat(50));
    console.log('LOGIN CREDENTIALS');
    console.log('='.repeat(50));
    console.log('\nAdmin Account:');
    console.log('  Email:    admin@eventbooking.com');
    console.log('  Password: Admin@123');
    console.log('\nTest User Accounts:');
    console.log('  Email:    user@eventbooking.com');
    console.log('  Password: User@123');
    console.log('\n  Email:    john@example.com');
    console.log('  Password: User@456');
    console.log('\n' + '='.repeat(50));

    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('✗ Error seeding database:', error);
    process.exit(1);
  }
}

seed();
