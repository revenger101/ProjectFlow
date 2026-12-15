import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, type TransformFnParams } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { CLIENT_TYPES, type ClientType } from '@projectflow/shared';

// Retourne `unknown` : évite l'erreur no-unsafe-return (value est typé any par class-transformer)
const trim = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

const trimLowerCase = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

// Un champ facultatif laissé vide dans le formulaire vaut "non renseigné".
const emptyToUndefined = ({ value }: TransformFnParams): unknown => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

const PHONE_REGEX = /^\+?[0-9 ().-]{6,30}$/;
const TAX_ID_REGEX = /^[0-9A-Za-z/]{5,30}$/;

export class CreateClientDto {
  @ApiProperty({ example: 'Acme Tunisie', description: 'Nom de l’entreprise ou de la personne' })
  @IsString()
  @IsNotEmpty({ message: 'Le nom est obligatoire' })
  @MaxLength(150)
  @Transform(trim)
  name!: string;

  @ApiPropertyOptional({
    enum: CLIENT_TYPES,
    enumName: 'ClientType',
    default: 'ENTREPRISE',
    example: 'ENTREPRISE',
  })
  @IsOptional()
  @IsEnum(CLIENT_TYPES, { message: 'Le type doit être ENTREPRISE ou PARTICULIER' })
  type?: ClientType;

  @ApiPropertyOptional({ example: 'Technologie', description: 'Secteur d’activité' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Transform(emptyToUndefined)
  industry?: string;

  @ApiPropertyOptional({ example: 'SARL', description: 'Forme juridique' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Transform(emptyToUndefined)
  legalForm?: string;

  @ApiPropertyOptional({ example: '1234567/A/M/000', description: 'Matricule fiscal' })
  @IsOptional()
  @IsString()
  @Matches(TAX_ID_REGEX, { message: 'Le matricule fiscal est invalide' })
  @Transform(emptyToUndefined)
  taxId?: string;

  @ApiPropertyOptional({ example: '0123456X', description: 'Registre national des entreprises' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Transform(emptyToUndefined)
  rne?: string;

  @ApiProperty({ example: 'contact@acme.tn' })
  @IsNotEmpty({ message: 'L’email est obligatoire' })
  @IsEmail({}, { message: 'Email invalide' })
  @Transform(trimLowerCase)
  email!: string;

  @ApiPropertyOptional({ example: '+216 71 123 456' })
  @IsOptional()
  @IsString()
  @Matches(PHONE_REGEX, { message: 'Le numéro de téléphone est invalide' })
  @Transform(emptyToUndefined)
  phone?: string;

  @ApiPropertyOptional({ example: 'https://www.acme.tn' })
  @IsOptional()
  @IsUrl(
    { require_protocol: true, protocols: ['http', 'https'], require_tld: false },
    { message: 'L’URL du site web est invalide' },
  )
  @Transform(emptyToUndefined)
  website?: string;

  @ApiPropertyOptional({ example: '12 rue du Lac Léman' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  @Transform(emptyToUndefined)
  address?: string;

  @ApiPropertyOptional({ example: 'Les Berges du Lac' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Transform(emptyToUndefined)
  city?: string;

  @ApiPropertyOptional({ example: '1053' })
  @IsOptional()
  @IsString()
  @Length(2, 10, { message: 'Le code postal est invalide' })
  @Matches(/^[0-9A-Za-z -]+$/, { message: 'Le code postal est invalide' })
  @Transform(emptyToUndefined)
  postalCode?: string;

  @ApiPropertyOptional({ example: 'Tunisie', default: 'Tunisie' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Transform(emptyToUndefined)
  country?: string;

  @ApiPropertyOptional({ example: 'Client satisfait de la phase précédente.' })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  @Transform(emptyToUndefined)
  notes?: string;
}
