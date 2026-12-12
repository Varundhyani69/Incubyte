import { Repository } from 'typeorm';
import bcrypt from 'bcrypt';
import { User, UserRole } from '../database/entities';

interface RegisterData {
  email: string;
  password: string;
  role?: UserRole;
}

export class AuthService {
  private readonly SALT_ROUNDS = 10;
  private readonly EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  constructor(private userRepository: Repository<User>) {}

  async register(data: RegisterData): Promise<User> {
    // Validate email format
    if (!this.EMAIL_REGEX.test(data.email)) {
      throw new Error('Invalid email format');
    }

    // Validate password length
    if (data.password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }

    // Check if email already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('Email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, this.SALT_ROUNDS);

    // Create new user
    const user = this.userRepository.create({
      email: data.email,
      passwordHash,
      role: data.role || UserRole.USER,
    });

    // Save to database
    return await this.userRepository.save(user);
  }
}
