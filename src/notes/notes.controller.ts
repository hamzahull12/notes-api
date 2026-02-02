import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  UsePipes,
} from '@nestjs/common';
import { NotesService } from './notes.service';
import { JoiValidationPipe } from 'src/common/pipes/joi-validation.pipe';
import { notesSchema, updateNoteSchema } from './validation/notes.schema';
import { CreateNotePayload } from './dto/create-note.payload';
import { UpdateNotePayload } from './dto/update-note.payload';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  @HttpCode(201)
  @UsePipes(new JoiValidationPipe(notesSchema))
  async postNote(@Body() payload: CreateNotePayload) {
    const result = await this.notesService.addNote(payload);
    return {
      status: 'success',
      message: 'Catatan berhasil ditambahkan',
      data: {
        noteId: result,
      },
    };
  }

  @Get()
  async getAllNotes() {
    const notes = await this.notesService.getNotes();
    return {
      status: 'success',
      data: {
        notes,
      },
    };
  }

  @Get(':id')
  async getNoteById(@Param('id') id: string) {
    const note = await this.notesService.getNotesById(id);
    return {
      status: 'success',
      data: {
        note,
      },
    };
  }

  @Put(':id')
  async putNoteById(
    @Param('id') id: string,
    @Body(
      new JoiValidationPipe(
        updateNoteSchema,
        'Catatan gagal diperbarui. Payload tidak valid',
      ),
    )
    payload: UpdateNotePayload,
  ) {
    const note = await this.notesService.editNoteById(id, payload);
    return {
      status: 'success',
      message: 'Catatan berhasil diperbarui',
      data: { note },
    };
  }

  @Delete(':id')
  async deleteNoteById(@Param('id') id: string) {
    await this.notesService.deleteNoteById(id);
    return {
      status: 'success',
      message: 'Catatan berhasil dihapus',
    };
  }
}
