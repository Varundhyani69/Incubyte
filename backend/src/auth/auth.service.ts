import { Repository } from 'typeorm';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../database/entities';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { validateDto } from '../utils/validator';
import { LoginResponse, JwtPayload } from '../types/auth.types';

export class AuthService {
  private readonly SALT_ROUNDS = 10;
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
  private readonly JWT_EXPIRATION = process.env.JWT_EXPIRATION || '24h';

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

  async login(data: LoginDto | Record<string, unknown>): Promise<LoginResponse> {
    // Validate input using DTO
    const validatedData = await validateDto(LoginDto, data);

    // Find user by email
    const user = await this.userRepository.findOne({
      where: { email: validatedData.email },
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await this.verifyPassword(validatedData.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = this.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Return response without password hash
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }

  private async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, this.SALT_ROUNDS);
  }

  private async verifyPassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }

  private generateToken(payload: JwtPayload): string {
    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRATION,
    } as jwt.SignOptions);
  }
}
