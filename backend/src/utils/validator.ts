import { validate, ValidationError } from 'class-validator';
import { plainToClass } from 'class-transformer';

export class ValidationException extends Error {
  constructor(
    message: string,
    public errors: ValidationError[],
  ) {
    super(message);
    this.name = 'ValidationException';
  }
}

export async function validateDto<T extends object>(
  dtoClass: new () => T,
  data: unknown,
): Promise<T> {
  const dtoInstance = plainToClass(dtoClass, data);
  const errors = await validate(dtoInstance);

  if (errors.length > 0) {
    const firstError = errors[0];
    const firstMessage = firstError.constraints
      ? Object.values(firstError.constraints)[0]
      : 'Validation failed';
    throw new ValidationException(firstMessage, errors);
  }

  return dtoInstance;
}
