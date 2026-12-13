import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform, type TransformFnParams } from 'class-transformer';



// Retourne `unknown` : évite l'erreur no-unsafe-return (value est typé any par class-transformer)
const trim = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

const trimLowerCase = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;
export const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
export const PASSWORD_MESSAGE =
  'Le mot de passe doit contenir au moins 8 caractères, dont une lettre et un chiffre';

export class CreateUserDto {
    @ApiProperty({ example: 'Meriem' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Transform(trim)
  firstName!: string;

  @ApiProperty({ example: 'Ben Salah' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  @Transform(trim)
  lastName!: string;

  @ApiProperty({ example: 'amel@sesame.com.tn' })
  @IsEmail({}, { message: 'Email invalide' })
  @Transform(trimLowerCase)
  email!: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8, { message: PASSWORD_MESSAGE })
  @Matches(PASSWORD_REGEX, { message: PASSWORD_MESSAGE })
  password!: string;

  @ApiProperty({ description: 'Identifiant du rôle (obligatoire)' })
  @IsUUID()
  roleId!: string;
}
