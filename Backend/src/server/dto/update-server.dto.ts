import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MinLength,
  MaxLength,
  IsInt,
} from 'class-validator';

export class UpdateServerDto {
  @IsString()
  @IsOptional()
  @MinLength(3, { message: 'Le nom doit contenir au moins 3 caractères' })
  @MaxLength(50, { message: 'Le nom ne peut pas dépasser 50 caractères' })
  name?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500, {
    message: 'La description ne peut pas dépasser 500 caractères',
  })
  description?: string;
}

export class JoinServerDto {
  @IsString()
  @IsNotEmpty({ message: "Le code d'invitation est requis" })
  inviteCode: string;
}

export class UpdateMemberRoleDto {
  @IsString()
  @IsNotEmpty({ message: 'Le rôle est requis' })
  role: 'admin' | 'member' | 'owner';
}

export class KickMemberDto {
  @IsString()
  @IsNotEmpty({ message: 'le code user est requis' })
  userId: string;
}

export class BanMemberDto {
  @IsString()
  userId: string;

  @IsInt()
  @IsOptional()
  duration: number;
}
