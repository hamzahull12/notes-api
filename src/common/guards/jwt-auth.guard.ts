import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { AuthenticationError } from '../exceptions/AuthenticationError';
import { TokenManagerService } from '../security/token-manager.service';

interface AuthRequest extends Request {
  user?: {
    id: string;
  };
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly tokenManager: TokenManagerService) {}
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();

    const authHeader = request.headers.authorization;

    if (!authHeader) {
      throw new AuthenticationError('Authorization header tidak ada');
    }

    const [type, token] = authHeader.split(' ');
    if (type !== 'Bearer' || !token) {
      throw new AuthenticationError('Format authorization tidak valid');
    }

    const payload = this.tokenManager.verifyAccessToken(token);
    request['user'] = payload;
    return true;
  }
}
