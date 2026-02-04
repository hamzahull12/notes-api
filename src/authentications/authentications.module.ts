import { Module } from '@nestjs/common';
import { AuthenticationsService } from './authentications.service';
import { AuthenticationsController } from './authentications.controller';
import { DatabaseModule } from 'src/database/database.module';
import { SecurityModule } from 'src/common/security/security.module';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [DatabaseModule, SecurityModule, UsersModule],
  providers: [AuthenticationsService],
  controllers: [AuthenticationsController],
})
export class AuthenticationsModule {}
