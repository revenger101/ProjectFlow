import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type, type TransformFnParams } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
} from 'class-validator';
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  type ProjectPriority,
  type ProjectStatus,
} from '@projectflow/shared';

const trim = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

const emptyToUndefined = ({ value }: TransformFnParams): unknown => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

const normalizeTechnologies = ({ value }: TransformFnParams): unknown => {
  const raw: unknown = value;
  if (!Array.isArray(raw)) return raw;
  const items: unknown[] = raw;
  const cleaned = items
    .map((item) => (typeof item === 'string' ? item.trim() : item))
    .filter((item): item is string => typeof item === 'string' && item.length > 0);
  return [...new Set(cleaned)];
};

export class CreateProjectDto {
  @ApiProperty({ example: 'Plateforme SJE ProjectFlow', description: 'Nom du projet' })
  @IsString()
  @IsNotEmpty({ message: 'Le nom du projet est obligatoire' })
  @MaxLength(150, { message: 'Le nom du projet ne doit pas dépasser 150 caractères' })
  @Transform(trim)
  name!: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Identifiant du client actif associé (obligatoire)',
  })
  @IsNotEmpty({ message: 'Le client est obligatoire' })
  @IsUUID('all', { message: 'Identifiant client invalide' })
  clientId!: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440001',
    description: 'Identifiant du Team Lead responsable (obligatoire)',
  })
  @IsNotEmpty({ message: 'Le Team Lead est obligatoire' })
  @IsUUID('all', { message: 'Identifiant Team Lead invalide' })
  teamLeadId!: string;

  @ApiPropertyOptional({ example: 'Refonte complète du portail client.' })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  @Transform(emptyToUndefined)
  description?: string;

  @ApiPropertyOptional({ example: 'Livrer un MVP fonctionnel en 4 sprints.' })
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  @Transform(emptyToUndefined)
  objectives?: string;

  @ApiPropertyOptional({ example: '2026-12-21', description: 'Date de début (ISO 8601)' })
  @IsOptional()
  @IsDateString({}, { message: 'La date de début est invalide' })
  @Transform(emptyToUndefined)
  startDate?: string;

  @ApiPropertyOptional({ example: '2027-02-01', description: 'Deadline du projet (ISO 8601)' })
  @IsOptional()
  @IsDateString({}, { message: 'La deadline est invalide' })
  @Transform(emptyToUndefined)
  deadline?: string;

  @ApiPropertyOptional({ example: 4500, description: 'Budget prévisionnel positif (DT)' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Le budget doit être un nombre valide' })
  @IsPositive({ message: 'Le budget doit être strictement positif' })
  budget?: number;

  @ApiPropertyOptional({
    enum: PROJECT_PRIORITIES,
    enumName: 'Priority',
    default: 'MOYENNE',
    example: 'HAUTE',
  })
  @IsOptional()
  @IsEnum(PROJECT_PRIORITIES, {
    message: 'La priorité doit être BASSE, MOYENNE, HAUTE ou CRITIQUE',
  })
  priority?: ProjectPriority;

  @ApiPropertyOptional({
    enum: PROJECT_STATUSES,
    enumName: 'ProjectStatus',
    default: 'PROPOSITION',
    example: 'PROPOSITION',
    description: 'Statut initial du projet (§11.3, « Proposition » par défaut)',
  })
  @IsOptional()
  @IsEnum(PROJECT_STATUSES, { message: 'Statut de projet invalide' })
  status?: ProjectStatus;

  @ApiPropertyOptional({
    type: [String],
    example: ['Next.js', 'NestJS', 'PostgreSQL'],
    description: 'Technologies utilisées sur le projet',
  })
  @IsOptional()
  @Transform(normalizeTechnologies)
  @IsArray({ message: 'Les technologies doivent être une liste' })
  @IsString({ each: true, message: 'Chaque technologie doit être une chaîne de caractères' })
  @MaxLength(50, { each: true, message: 'Une technologie ne doit pas dépasser 50 caractères' })
  technologies?: string[];

  @ApiPropertyOptional({
    example: 'https://github.com/revenger101/ProjectFlow',
    description: 'URL du dépôt Git',
  })
  @IsOptional()
  @IsUrl(
    { require_protocol: true, protocols: ['http', 'https'], require_tld: false },
    { message: 'L’URL du dépôt Git est invalide' },
  )
  @Transform(emptyToUndefined)
  gitUrl?: string;

  @ApiPropertyOptional({
    type: [String],
    example: ['550e8400-e29b-41d4-a716-446655440002'],
    description: 'Identifiants des membres affectés au projet',
  })
  @IsOptional()
  @IsArray({ message: 'Les membres doivent être une liste' })
  @IsUUID('all', { each: true, message: 'Identifiant de membre invalide' })
  memberIds?: string[];
}
