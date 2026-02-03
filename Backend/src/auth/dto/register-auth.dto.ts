import {
  IsDateString,
  IsEmail,
  IsNotEmpty,
  IsString,
  Length,
} from 'class-validator';

export class RegisterAuthDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 255)
  username: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 255)
  name: string;

  @IsDateString()
  @IsNotEmpty()
  @Length(1, 255)
  birthDate: string;

  @IsString()
  @IsNotEmpty()
  @Length(1, 255)
  password: string;
}
