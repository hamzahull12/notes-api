import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { DATABASE_POOL } from 'src/database/database.module';
import { CreateNotePayload } from './dto/create-note.payload';
import { nanoid } from 'nanoid';
import { UpdateNotePayload } from './dto/update-note.payload';

type InsertNoteResult = {
  id: string;
};
@Injectable()
export class NotesService {
  constructor(
    @Inject(DATABASE_POOL)
    private readonly pool: Pool,
  ) {}
  async addNote(payload: CreateNotePayload): Promise<string> {
    const id = `note-${nanoid(16)}`;
    const timestamp = new Date().toISOString();

    const query = {
      text: `
        INSERT INTO notes (id, title, body, tags, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      values: [
        id,
        payload.title,
        payload.body,
        payload.tags,
        timestamp,
        timestamp,
      ],
    };
    const result = await this.pool.query<InsertNoteResult>(query);
    return result.rows[0].id;
  }

  async getNotes() {
    const result = await this.pool.query('SELECT * FROM notes');
    return result.rows;
  }

  async getNotesById(id: string) {
    const query = {
      text: 'SELECT * FROM notes WHERE id = $1',
      values: [id],
    };

    const result = await this.pool.query(query);
    if (result.rows.length === 0) {
      throw new HttpException(
        {
          status: 'fail',
          message: 'Catatan tidak ditemukan',
        },
        HttpStatus.NOT_FOUND,
      );
    }
    return result.rows[0];
  }

  async editNoteById(id: string, payload: UpdateNotePayload) {
    const timestamp = new Date().toISOString();
    const { title, body, tags } = payload;

    const query = {
      text: 'UPDATE notes SET title = $1, body = $2, tags = $3, updated_at = $4 WHERE id = $5 RETURNING id',
      values: [title, body, tags, timestamp, id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async deleteNoteById(id: string) {
    const query = {
      text: 'DELETE FROM notes WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await this.pool.query(query);
    if (result.rows.length === 0) {
      throw new HttpException(
        {
          status: 'fail',
          message: 'Catatan tidak ditemukan',
        },
        HttpStatus.NOT_FOUND,
      );
    }
    return result.rows[0];
  }
}
