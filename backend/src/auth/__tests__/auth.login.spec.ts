import { AppDataSource } from '../../config/database';
import { AuthService } from '../auth.service';
import { User } from '../../database/entities';
import { Repository } from 'typeorm';

describe('AuthService - User Login', () => {
  let authService: AuthService;
  let userRepository: Repository<User>;

  beforeAll(async () => {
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
    await userRepository.query('TRUNCATE TABLE users CASCADE');
  });

  describe('login', () => {
    it('should login with valid credentials and return JWT', async () => {
      // First register a user
      await authService.register({
        email: 'test@example.com',
        password: 'password123',
      });

      // Then login
      const result = await authService.login({
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result).toBeDefined();
      expect(result.token).toBeDefined();
      expect(typeof result.token).toBe('string');
      expect(result.token.split('.').length).toBe(3); // JWT has 3 parts
      expect(result.user).toBeDefined();
      expect(result.user.email).toBe('test@example.com');
      // User object should not contain passwordHash
      expect('passwordHash' in result.user).toBe(false);
    });

    it('should reject invalid password', async () => {
      await authService.register({
        email: 'test@example.com',
        password: 'password123',
      });

      await expect(
        authService.login({
          email: 'test@example.com',
          password: 'wrongpassword',
        }),
      ).rejects.toThrow('Invalid credentials');
    });

    it('should reject non-existent user', async () => {
      await expect(
        authService.login({
          email: 'nonexistent@example.com',
          password: 'password123',
        }),
      ).rejects.toThrow('Invalid credentials');
    });

    it('should validate email format in login', async () => {
      await expect(
        authService.login({
          email: 'invalid-email',
          password: 'password123',
        }),
      ).rejects.toThrow('Invalid email format');
    });
  });
});
