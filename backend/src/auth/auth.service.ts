import { Repository } from 'typeorm';
import bcrypt from 'bcrypt';
import { User } from '../database/entities';
import { RegisterDto } from './dto/register.dto';
import { validateDto } from '../utils/validator';

export class AuthService {
  private readonly SALT_ROUNDS = 10;

  constructor(private userRepository: Repository<User>) {}

  async register(data: RegisterDto | Record<string, unknown>): Promise<User> {
    // Validate input using DTO
    const validatedData = await validateDto(RegisterDto, data);

    // Check if email already exists
    const existingUser = await this.userRepository.findOne({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      throw new Error('Email already exists');
    }

    // Hash password
    const passwordHash = await this.hashPassword(validatedData.password);

    // Create new user
    const user = this.userRepository.create({
      email: validatedData.email,
      passwordHash,
      role: validatedData.role,
    });

    // Save to database
    return await this.userRepository.save(user);
  }

  private async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, this.SALT_ROUNDS);
  }
}
