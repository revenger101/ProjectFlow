import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { PROJECT_STATUSES } from '@projectflow/shared';
import type { ProjectStatus } from '@projectflow/shared';

export class ProjectStatusHistoryDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Identifiant de l\'historique',
  })
  @IsUUID()
  id!: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440001',
    description: 'Identifiant du projet concerné',
  })
  @IsUUID()
  projectId!: string;

  @ApiProperty({
    enum: PROJECT_STATUSES,
    example: 'PROPOSITION',
    description: 'Statut avant le changement',
  })
  @IsEnum([...PROJECT_STATUSES])
  previousStatus!: ProjectStatus;

  @ApiProperty({
    enum: PROJECT_STATUSES,
    example: 'PREPARATION',
    description: 'Statut après le changement',
  })
  @IsEnum([...PROJECT_STATUSES])
  newStatus!: ProjectStatus;

  @ApiPropertyOptional({
    example: 'Démarrage de la phase de préparation.',
    maxLength: 1000,
    description: 'Commentaire facultatif sur le changement',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;

  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440002',
    description: 'Identifiant de l\'auteur du changement',
  })
  @IsUUID()
  userId!: string;

  @ApiProperty({
    example: '2026-12-10T14:30:00Z',
    description: 'Date et heure du changement',
  })
  @IsDateString()
  createdAt!: Date;
}
