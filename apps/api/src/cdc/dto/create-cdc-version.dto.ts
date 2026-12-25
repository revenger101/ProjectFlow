import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCdcVersionDto {
  @ApiPropertyOptional({
    description: 'Commentaire décrivant les modifications de cette version',
    maxLength: 500,
    example: 'Ajout des besoins fonctionnels et du budget prévisionnel',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  comment?: string;
}
