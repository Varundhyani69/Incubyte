import { Router } from 'express';
import { AppDataSource } from '../config/database';
import { User } from '../database/entities';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';

const router = Router();

// Initialize dependencies
const userRepository = AppDataSource.getRepository(User);
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);

// Routes
router.post('/register', authController.register);
router.post('/login', authController.login);

export default router;
