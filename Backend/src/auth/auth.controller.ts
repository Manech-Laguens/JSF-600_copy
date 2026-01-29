import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() registerAuthDto: RegisterAuthDto): string {
    return this.authService.register(registerAuthDto);
  }

    @Post('login')
  login(@Body() loginAuthDto: LoginAuthDto): string {
    return this.authService.login(loginAuthDto);
  }


  @Get()
  findAll() {
    return this.authService.findAll();
  }

  @Get(':id/:test')
  findOne(@Param('id') id: string, @Param("test") test: string) {
    return this.authService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateAuthDto) {
    return this.authService.update(+id, updateAuthDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.authService.remove(+id);
  }
}
