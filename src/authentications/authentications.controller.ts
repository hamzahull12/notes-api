import { Body, Controller, Delete, HttpCode, Post, Put } from '@nestjs/common';
import { TokenManagerService } from 'src/common/security/token-manager.service';
import { UsersService } from 'src/users/users.service';
import { AuthenticationsService } from './authentications.service';
import { JoiValidationPipe } from 'src/common/pipes/joi-validation.pipe';
import {
  authRefreshToken,
  deleteRefreshToken,
  loginAuthSchema,
} from './validation/auth-schema';
import { AuthDto } from './dto/auth-dto';
import { RefreshToken } from './dto/refreshToken.dto';

@Controller('authentications')
export class AuthenticationsController {
  constructor(
    private readonly usersService: UsersService,
    private readonly tokenManager: TokenManagerService,
    private readonly authService: AuthenticationsService,
  ) {}

  @Post()
  @HttpCode(201)
  async loginUser(
    @Body(new JoiValidationPipe(loginAuthSchema)) payload: AuthDto,
  ) {
    const { username, password } = payload;

    const id = await this.usersService.verifyUserCredential(username, password);
    const accessToken = this.tokenManager.generateAccessToken({ id });
    const refreshToken = this.tokenManager.generateRefreshToken({ id });

    await this.authService.addRefreshToken(refreshToken);
    return {
      status: 'success',
      message: 'Authentication berhasil ditambahkan',
      data: {
        accessToken,
        refreshToken,
      },
    };
  }

  @Put()
  async refreshToken(
    @Body(new JoiValidationPipe(authRefreshToken)) payload: RefreshToken,
  ) {
    const { refreshToken } = payload;
    await this.authService.verifyRefreshToken(refreshToken);
    const { id } = this.tokenManager.verifyRefreshToken(refreshToken);
    const accessToken = this.tokenManager.generateAccessToken({ id });
    return {
      status: 'success',
      message: 'Access Token berhasil diperbarui',
      data: {
        accessToken,
      },
    };
  }

  @Delete()
  async logoutUser(
    @Body(new JoiValidationPipe(deleteRefreshToken)) payload: RefreshToken,
  ) {
    const { refreshToken } = payload;
    await this.authService.verifyRefreshToken(refreshToken);
    await this.authService.deleteRefreshToken(refreshToken);
    return {
      status: 'success',
      message: 'Refresh token berhasil dihapus',
    };
  }
}
