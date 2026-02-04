import { Module } from '@nestjs/common';
import { NotesModule } from './notes/notes.module';
import { UsersModule } from './users/users.module';
import { AuthenticationsModule } from './authentications/authentications.module';

@Module({
  imports: [NotesModule, UsersModule, AuthenticationsModule],
})
export class AppModule {}
