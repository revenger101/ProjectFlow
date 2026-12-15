import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { PROJECT_STATUSES } from '@projectflow/shared';
import type { ProjectStatus } from '@projectflow/shared';

export class UpdateProjectStatusDto {
  @ApiProperty({
    enum: PROJECT_STATUSES,
    example: 'EN_DEVELOPPEMENT',
    description: 'Nouveau statut du projet (§11.3)',
  })
  @IsEnum([...PROJECT_STATUSES])
  status!: ProjectStatus;

  @ApiPropertyOptional({
    example:
      'Passage en développement après validation du cahier des charges client.',
    maxLength: 1000,
    description: 'Commentaire facultatif sur le changement de statut',
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  comment?: string;
}
