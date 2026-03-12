import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import type { Response } from 'express';
import { JwtAuthGuard } from './jwt-auth.guard';
import strict from 'assert/strict';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  //private : Accessible seulement dans cette classe
  //readonly : Ne peut pas être modifié après initialisation
  //myUsersService: UsersService = nom de la variable : type --> on initialise ici

  //@Body() -> Extrait le corps (body) de la requête HTTP
  // ✓ POST /auth/signup - Create a new user account
  @Post('register')
  async register(@Body() registerAuthDto: RegisterAuthDto) {
    return await this.authService.register(registerAuthDto);
  }

  //✓ POST /auth/login - Authenticate and get tokens
  @Post('login')
  async login(
    @Body() loginAuthDto: LoginAuthDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = await this.authService.login(loginAuthDto);

    res.cookie('jwt', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
      sameSite: 'strict',
    });

    return token;
  }

  //@Param() -> Extrait les paramètres d'URL
  // ✓ POST /auth/logout - Invalidate tokens
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Res({ passthrough: true }) res: Response, @Request() req?) {
    const userId = req.user?.userId.toString();
    await this.authService.logout(userId);
    res.clearCookie('jwt');
    return 'Succes';
  }

  @Get()
  async findAll() {
    return this.authService.findAll();
  }

  @Get(':id/:test')
  async findOne(@Param('id') id: string, @Param('test') test: string) {
    return this.authService.findOne(id);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.authService.updateStatus(id, status);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.authService.remove(id);
  }
}

@Controller()
@UseGuards(JwtAuthGuard)
export class getController {
  constructor(private readonly authService: AuthService) {}
  // GET /me - Get current user information
  @Get('me')
  async getMe(@Request() req) {
    const userId = req.user?.userId;
    return this.authService.getMe(userId);
  }

  @Patch('me/avatar')
  async updateAvatar(@Request() req, @Body('avatar') avatar: string) {
    const userId = req.user?.userId;
    return this.authService.updateAvatar(userId, avatar);
  }
}
