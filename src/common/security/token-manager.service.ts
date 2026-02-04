import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { AuthenticationError } from '../exceptions/AuthenticationError';

export interface TokenPayload {
  id: string;
}

@Injectable()
export class TokenManagerService {
  generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, process.env.ACCESS_TOKEN_KEY as string);
  }
  generateRefreshToken(payload: TokenPayload): string {
    return jwt.sign(payload, process.env.REFRESH_TOKEN_KEY as string);
  }
  verifyRefreshToken(refreshToken: string): TokenPayload {
    try {
      return jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_KEY as string,
      ) as TokenPayload;
    } catch {
      throw new AuthenticationError('Kredensial yang Anda berikan salah');
    }
  }
  verifyAccessToken(refreshToken: string): TokenPayload {
    try {
      return jwt.verify(
        refreshToken,
        process.env.ACCESS_TOKEN_KEY as string,
      ) as TokenPayload;
    } catch {
      throw new AuthenticationError('Access token tidak valid');
    }
  }
}
