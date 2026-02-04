import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { InvariantError } from 'src/common/exceptions/InvariantError';
import { DATABASE_POOL } from 'src/database/database.module';

@Injectable()
export class AuthenticationsService {
  constructor(
    @Inject(DATABASE_POOL)
    private readonly pool: Pool,
  ) {}

  async addRefreshToken(token: string) {
    const query = {
      text: 'INSERT INTO authentications VALUES($1)',
      values: [token],
    };
    await this.pool.query(query);
  }

  async deleteRefreshToken(token: string) {
    const query = {
      text: 'DELETE FROM authentications WHERE token=$1',
      values: [token],
    };
    const result = await this.pool.query(query);
    if (!result.rowCount) {
      throw new InvariantError('Refresh token tidak valid');
    }
  }

  async verifyRefreshToken(token: string) {
    const query = {
      text: 'SELECT token FROM authentications WHERE token=$1',
      values: [token],
    };
    const result = await this.pool.query(query);
    if (!result.rowCount) {
      throw new InvariantError('Refresh token tidak valid');
    }
  }
}
