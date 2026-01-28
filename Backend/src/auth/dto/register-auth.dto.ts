import { IsDate, IsDateString, IsEmail, IsNotEmpty, IsString, Length } from "class-validator"

export class RegisterAuthDto {
    @IsEmail()
    email: string

    @IsString()
    @Length(1, 6)
    pseudo: string

    @IsString()
    @Length(1, 255)
    username: string

    @IsDateString()
    @Length(1, 255)
    birthDate: string

    @IsString()
    @Length(1, 255)
    password: string
}

export class LoginAuthDto {
    @IsEmail()
    email: string

    @IsString()
    @Length(1, 6)
    pseudo: string

    @IsString()
    @Length(1, 255)
    username: string

    @IsDateString()
    @Length(1, 255)
    birthDate: string

    @IsString()
    @Length(1, 255)
    password: string
}