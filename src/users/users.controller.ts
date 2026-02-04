import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { JoiValidationPipe } from 'src/common/pipes/joi-validation.pipe';
import { userSchema } from './validation/users.schema';
import { UserDto } from './dto/user-register';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @HttpCode(201)
  async postUser(@Body(new JoiValidationPipe(userSchema)) payload: UserDto) {
    const id = await this.usersService.addUser(payload);
    return {
      status: 'success',
      message: 'User berhasil ditambahkan',
      data: {
        id,
      },
    };
  }

  @Get(':id')
  async getUsers(@Param('id') id: string) {
    const user = await this.usersService.getUser(id);
    return {
      status: 'success',
      data: {
        user,
      },
    };
  }
}
