import { Module } from '@nestjs/common';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';
import { DatabaseModule } from 'src/database/database.module';
import { SecurityModule } from 'src/common/security/security.module';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@Module({
  imports: [DatabaseModule, SecurityModule],
  controllers: [NotesController],
  providers: [NotesService, JwtAuthGuard],
})
export class NotesModule {}
