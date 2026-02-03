import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  isString,
  IsString,
  Length,
} from 'class-validator';

export class RegisterAuthDto {
  @IsEmail()
  @IsString()
  email: string;

  @IsString()
  @Length(1, 255)
  username: string;

  @IsString()
  @Length(1, 255)
  name: string;

  @IsDateString()
  @Length(1, 255)
  birthDate: string;

  @IsString()
  @Length(1, 255)
  password: string;

  //@IsString()
  //@Length(1, 255)
  //confirmPassword: string;
}
