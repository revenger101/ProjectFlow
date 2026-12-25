import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { Transform, Type, type TransformFnParams } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

/** Niveau d'une compétence : de 1 (débutant) à 4 (expert). */
export const MIN_SKILL_LEVEL = 1;
export const MAX_SKILL_LEVEL = 4;
/** Il n'y a que 168 heures dans une semaine. */
export const MAX_WEEKLY_HOURS = 168;

// Retourne `unknown` : évite l'erreur no-unsafe-return (value est typé any par class-transformer)
const trim = ({ value }: TransformFnParams): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class MemberSkillInputDto {
  @ApiProperty({ description: 'Identifiant de la compétence' })
  @IsUUID()
  skillId!: string;

  @ApiProperty({ minimum: MIN_SKILL_LEVEL, maximum: MAX_SKILL_LEVEL })
  @IsInt({ message: 'Le niveau doit être un nombre entier' })
  @Min(MIN_SKILL_LEVEL, { message: `Le niveau doit être compris entre ${MIN_SKILL_LEVEL} et ${MAX_SKILL_LEVEL}` })
  @Max(MAX_SKILL_LEVEL, { message: `Le niveau doit être compris entre ${MIN_SKILL_LEVEL} et ${MAX_SKILL_LEVEL}` })
  level!: number;
}

export class UpdateMemberProfileDto {
  @ApiPropertyOptional({ example: 'Pôle développement', description: 'Chaîne vide = effacer' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Transform(trim)
  pole?: string;

  @ApiPropertyOptional({ description: 'Heures disponibles par semaine', minimum: 0, maximum: MAX_WEEKLY_HOURS })
  @IsOptional()
  @IsInt({ message: "Les heures disponibles doivent être un nombre entier" })
  @Min(0, { message: 'Les heures disponibles doivent être positives' })
  @Max(MAX_WEEKLY_HOURS, { message: `Les heures disponibles ne peuvent pas dépasser ${MAX_WEEKLY_HOURS} par semaine` })
  weeklyHours?: number;

  @ApiPropertyOptional({ description: 'Présentation. Chaîne vide = effacer' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  @Transform(trim)
  bio?: string;

  @ApiPropertyOptional({
    type: [MemberSkillInputDto],
    description: "Remplace l'ensemble des compétences du membre (absent = inchangé)",
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique((skill: MemberSkillInputDto) => skill.skillId, {
    message: 'Une compétence ne peut apparaître qu’une seule fois',
  })
  @ValidateNested({ each: true })
  @Type(() => MemberSkillInputDto)
  skills?: MemberSkillInputDto[];
}
