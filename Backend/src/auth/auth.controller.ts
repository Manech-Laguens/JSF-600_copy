import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  //private : Accessible seulement dans cette classe
  //readonly : Ne peut pas être modifié après initialisation
  //myUsersService: UsersService = nom de la variable : type --> on initialise ici

  @Post('register')
  async register(@Body() registerAuthDto: RegisterAuthDto) {
    return await this.authService.register(registerAuthDto);
  }

  @Post('login')
  async login(@Body() loginAuthDto: LoginAuthDto): Promise<string> {
    return this.authService.login(loginAuthDto);
  }

  //à voir l'utilité
  @Get()
  findAll() {
    return this.authService.findAll();
  }

  @Get(':id/:test')
  findOne(@Param('id') id: string, @Param('test') test: string) {
    return this.authService.findOne(+id);
  }

  //@Patch(':id')
  //update(@Param('id') id: string, @Body() updateAuthDto) {
  //  return this.authService.update(+id, updateAuthDto);
  //}

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.authService.updateStatus(id, status);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.authService.remove(+id);
  }
}
