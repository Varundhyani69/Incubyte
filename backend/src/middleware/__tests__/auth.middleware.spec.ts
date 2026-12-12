import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { authMiddleware } from '../auth.middleware';
import { UserRole } from '../../database/entities';

describe('AuthMiddleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockRequest = {
      headers: {},
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    nextFunction = jest.fn();
  });

  describe('authenticate', () => {
    it('should authenticate valid JWT token', () => {
      const payload = { userId: '123', email: 'test@example.com', role: UserRole.USER };
      const token = jwt.sign(payload, process.env.JWT_SECRET || 'your-secret-key');

      mockRequest.headers = {
        authorization: `Bearer ${token}`,
      };

      authMiddleware.authenticate(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
      expect(mockRequest.user).toBeDefined();
      expect(mockRequest.user?.userId).toBe('123');
      expect(mockRequest.user?.email).toBe('test@example.com');
    });

    it('should reject request without token', () => {
      mockRequest.headers = {};

      authMiddleware.authenticate(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'UNAUTHORIZED',
          message: 'No token provided',
        },
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should reject invalid token', () => {
      mockRequest.headers = {
        authorization: 'Bearer invalid-token',
      };

      authMiddleware.authenticate(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid token',
        },
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should reject expired token', () => {
      const payload = { userId: '123', email: 'test@example.com', role: UserRole.USER };
      const token = jwt.sign(payload, process.env.JWT_SECRET || 'your-secret-key', {
        expiresIn: '-1s', // Already expired
      });

      mockRequest.headers = {
        authorization: `Bearer ${token}`,
      };

      authMiddleware.authenticate(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Token has expired',
        },
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });
  });

  describe('requireRole', () => {
    beforeEach(() => {
      mockRequest.user = {
        userId: '123',
        email: 'test@example.com',
        role: UserRole.USER,
      };
    });

    it('should allow access if user has required role', () => {
      const middleware = authMiddleware.requireRole(UserRole.USER);

      middleware(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
      expect(mockResponse.status).not.toHaveBeenCalled();
    });

    it('should deny access if user lacks required role', () => {
      const middleware = authMiddleware.requireRole(UserRole.ADMIN);

      middleware(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'FORBIDDEN',
          message: 'Insufficient permissions',
        },
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should allow access if user has one of multiple required roles', () => {
      const middleware = authMiddleware.requireRole(UserRole.USER, UserRole.ADMIN);

      middleware(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
    });

    it('should deny access if user is not authenticated', () => {
      mockRequest.user = undefined;
      const middleware = authMiddleware.requireRole(UserRole.USER);

      middleware(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });
  });
});
