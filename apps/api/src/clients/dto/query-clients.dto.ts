import { ApiPropertyOptional } from '@nestjs/swagger';
import { CLIENT_STATUSES, type ClientStatus } from '@projectflow/shared';
import { IsEnum, IsOptional } from 'class-validator';

export class QueryClientsDto {
  @ApiPropertyOptional({
    enum: CLIENT_STATUSES,
    enumName: 'ClientStatus',
    description: 'Filtrer les clients par statut (ex. ACTIF pour exclure les archivés)',
  })
  @IsOptional()
  @IsEnum(CLIENT_STATUSES, { message: 'Statut de client invalide' })
  status?: ClientStatus;
}
