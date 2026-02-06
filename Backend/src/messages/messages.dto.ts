import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class MessageDto {
  @IsString()
  @IsNotEmpty({ message: 'Le message ne peut pas être vide' })
  @MinLength(1, { message: 'Le message doit contenir au moins 1 caractère' })
  @MaxLength(2000, {
    message: 'Le message ne peut pas dépasser 2000 caractères',
  })
  content: string;
}
