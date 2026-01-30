import { Injectable } from '@nestjs/common';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';

@Injectable()
export class AuthService {
  register(registerAuthDto: RegisterAuthDto) {
    console.log(registerAuthDto);
    console.log(' Service RegisterAuth ok');

    return 'Success';
  }

  login(loginAuthDto: LoginAuthDto) {
    console.log(loginAuthDto);
    console.log('Service LoginAuth ');

    return 'Success';
  }

  findAll() {
    return `This action returns all auth`;
  }

  findOne(id: number) {
    return `This action returns a #${id} auth`;
  }

  update(id: number, updateAuthDto) {
    return `This action updates a #${id} auth`;
  }

  updateStatus(id: string, status: string) {
    return `This action updates a #${id} #${status} auth`;
  }

  remove(id: number) {
    return `This action removes a #${id} auth`;
  }
}
