import { AppDataSource } from '../../config/database';
import { AuthService } from '../auth.service';
import { User, UserRole } from '../../database/entities';
import { Repository } from 'typeorm';

describe('AuthService - User Registration', () => {
  let authService: AuthService;
  let userRepository: Repository<User>;

  beforeAll(async () => {
    // Initialize test database connection
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    userRepository = AppDataSource.getRepository(User);
    authService = new AuthService(userRepository);
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    // Clean up users table before each test (with CASCADE to handle foreign keys)
    await userRepository.query('TRUNCATE TABLE users CASCADE');
  });

  describe('register', () => {
    it('should register a new user with hashed password', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const user = await authService.register(userData);

      expect(user).toBeDefined();
      expect(user.id).toBeDefined();
      expect(user.email).toBe('test@example.com');
      expect(user.role).toBe(UserRole.USER);
      expect(user.passwordHash).toBeDefined();
      expect(user.passwordHash).not.toBe('password123'); // Password should be hashed
    });

    it('should reject duplicate email', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
      };

      await authService.register(userData);

      await expect(authService.register(userData)).rejects.toThrow('Email already exists');
    });

    it('should validate email format', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'password123',
      };

      await expect(authService.register(userData)).rejects.toThrow('Invalid email format');
    });

    it('should validate password length', async () => {
      const userData = {
        email: 'test@example.com',
        password: '123', // Too short
      };

      await expect(authService.register(userData)).rejects.toThrow(
        'Password must be at least 6 characters',
      );
    });
  });
});
