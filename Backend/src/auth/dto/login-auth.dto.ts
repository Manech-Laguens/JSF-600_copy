import { IsEmail, IsString, Length } from 'class-validator';

export class LoginAuthDto {
  @IsEmail()
  email: string;

  @IsString()
  @Length(1, 255)
  password: string;
}
