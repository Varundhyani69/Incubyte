import { DataSource } from 'typeorm';
import dotenv from 'dotenv';

dotenv.config();

// Support both individual env vars (local) and DATABASE_URL (Render)
const databaseConfig = process.env.DATABASE_URL
  ? {
      type: 'postgres' as const,
      url: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false, // Required for Render's SSL
      },
    }
  : {
      type: 'postgres' as const,
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_DATABASE || 'event_booking',
    };

export const AppDataSource = new DataSource({
  ...databaseConfig,
  synchronize: ['development', 'test'].includes(process.env.NODE_ENV ?? ''), // Auto-sync in dev + test
  logging: process.env.NODE_ENV === 'development',
  entities: [__dirname + '/../database/entities/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
  subscribers: [],
});
