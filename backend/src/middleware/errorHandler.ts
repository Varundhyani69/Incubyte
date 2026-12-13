import { Request, Response, NextFunction } from 'express';
import { ValidationException } from '../utils/validator';

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error('Error:', err);

  // Validation errors
  if (err instanceof ValidationException) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: err.message,
        details: err.errors.map((e) => ({
          field: e.property,
          constraints: e.constraints,
        })),
      },
    } as ErrorResponse);
    return;
  }

  // Business logic errors (custom error messages)
  if (err.message === 'Email already exists') {
    res.status(409).json({
      error: {
        code: 'EMAIL_EXISTS',
        message: err.message,
      },
    } as ErrorResponse);
    return;
  }

  if (err.message === 'Invalid credentials') {
    res.status(401).json({
      error: {
        code: 'INVALID_CREDENTIALS',
        message: err.message,
      },
    } as ErrorResponse);
    return;
  }

  if (err.message === 'Event code already exists') {
    res.status(409).json({
      error: {
        code: 'EVENT_CODE_EXISTS',
        message: err.message,
      },
    } as ErrorResponse);
    return;
  }

  if (err.message === 'Event not found') {
    res.status(404).json({
      error: {
        code: 'EVENT_NOT_FOUND',
        message: err.message,
      },
    } as ErrorResponse);
    return;
  }

  if (
    err.message.includes('must be positive') ||
    err.message.includes('is required') ||
    err.message.includes('Invalid') ||
    err.message.includes('must be at least') ||
    err.message.includes('Not enough seats') ||
    err.message.includes('Cannot book') ||
    err.message.includes('Cannot cancel') ||
    err.message.includes('already cancelled') ||
    err.message.includes('already have an active booking') ||
    err.message.includes('Cannot create an event in the past') ||
    err.message.includes('Cannot book more than')
  ) {
    res.status(400).json({
      error: {
        code: 'BAD_REQUEST',
        message: err.message,
      },
    } as ErrorResponse);
    return;
  }

  if (err.message.includes('Not authorized')) {
    res.status(403).json({
      error: {
        code: 'FORBIDDEN',
        message: err.message,
      },
    } as ErrorResponse);
    return;
  }

  if (err.message.includes('not found') || err.message.includes('Not found')) {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: err.message,
      },
    } as ErrorResponse);
    return;
  }

  // Default internal server error
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: process.env.NODE_ENV === 'production' ? 'An unexpected error occurred' : err.message,
    },
  } as ErrorResponse);
};
