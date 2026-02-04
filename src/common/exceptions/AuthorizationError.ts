import { HttpStatus } from '@nestjs/common';
import { ClientError } from './ClientError';

export class AuthorizationError extends ClientError {
  constructor(message: string) {
    super(message, HttpStatus.FORBIDDEN);
  }
}
