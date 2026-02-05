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

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  //private : Accessible seulement dans cette classe
  //readonly : Ne peut pas être modifié après initialisation
  //myUsersService: UsersService = nom de la variable : type --> on initialise ici

  //@Body() -> Extrait le corps (body) de la requête HTTP
  @Post('register')
  async register(@Body() registerAuthDto: RegisterAuthDto) {
    return await this.authService.register(registerAuthDto);
  }

  @Post('login')
  async login(
    @Body() loginAuthDto: LoginAuthDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = this.authService.login(loginAuthDto);

    res.cookie('jwt', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
    });

    return await token;
  }

  //@Param() -> Extrait les paramètres d'URL
  @Post('logout')
  async logout(@Param('id') id: string) {
    return this.authService.logout(id);
  }

  @Get()
  async findAll() {
    return this.authService.findAll();
  }

  @Get(':id/:test')
  async findOne(@Param('id') id: string, @Param('test') test: string) {
    return this.authService.findOne(id);
  }

  //@Patch(':id')
  //update(@Param('id') id: string, @Body() updateAuthDto) {
  //  return this.authService.update(+id, updateAuthDto);
  //}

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

  @Get('me')
  async getMe(@Request() req) {
    const userId = req.user?.userId;
    return this.authService.getMe(userId);
  }
}
