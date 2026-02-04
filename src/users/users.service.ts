import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from 'src/database/database.module';
import { UserDto } from './dto/user-register';
import { nanoid } from 'nanoid';
import bcrypt from 'bcrypt';
import { NotFoundError } from 'src/common/exceptions/NotFoundError';
import { InvariantError } from 'src/common/exceptions/InvariantError';
import { isPostgresError } from 'src/common/utils/is-postgres-error';
import { AuthenticationError } from 'src/common/exceptions/AuthenticationError';

interface RowId {
  id: string;
}
@Injectable()
export class UsersService {
  constructor(
    @Inject(DATABASE_POOL)
    private readonly pool: Pool,
  ) {}

  async addUser(payload: UserDto) {
    const { username, password, fullname } = payload;
    await this.verifyUsername(username);

    const id = `user-${nanoid(16)}`;
    const hashedPassword = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();

    const query = {
      text: 'INSERT INTO users VALUES($1, $2, $3, $4, $5, $6) RETURNING id',
      values: [id, username, hashedPassword, fullname, createdAt, createdAt],
    };

    try {
      const result = await this.pool.query<RowId>(query);
      return result.rows[0].id;
    } catch (error: unknown) {
      if (isPostgresError(error) && error.code === '23505') {
        throw new InvariantError('Username sudah digunakan');
      }
      throw error;
    }
  }

  async verifyUsername(username: string) {
    const query = {
      text: 'SELECT username FROM users WHERE username = $1',
      values: [username],
    };
    const result = await this.pool.query(query);
    if (result.rowCount) {
      throw new InvariantError(
        'Gagal menambahkan user. Username sudah digunakan.',
      );
    }
  }

  async getUser(id: string) {
    const query = {
      text: 'SELECT * FROM users WHERE id=$1',
      values: [id],
    };

    const result = await this.pool.query(query);
    if (!result.rowCount) {
      throw new NotFoundError('User tidak ditemukan');
    }
    return result.rows[0];
  }

  async verifyUserCredential(username: string, password: string) {
    const query = {
      text: 'SELECT id, password FROM users WHERE username = $1',
      values: [username],
    };
    interface UserCredentialRow {
      id: string;
      password: string;
    }

    const result = await this.pool.query<UserCredentialRow>(query);
    if (!result.rowCount) {
      throw new AuthenticationError('Kredensial yang Anda berikan salah');
    }

    const { id, password: hashedPassword } = result.rows[0];
    const match = await bcrypt.compare(password, hashedPassword);

    if (!match) {
      throw new AuthenticationError('Kredensial yang Anda berikan salah');
    }
    return id;
  }
}
