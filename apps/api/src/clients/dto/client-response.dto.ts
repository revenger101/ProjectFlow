import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  CLIENT_STATUSES,
  CLIENT_TYPES,
  type ClientDto,
  type ClientStatus,
  type ClientType,
} from '@projectflow/shared';

export class ClientResponseDto implements ClientDto {
  @ApiProperty({ format: 'uuid', example: '7b0a3f0e-8c1d-4b8e-9f5a-2d7c1e4a9b30' })
  id!: string;

  @ApiProperty({ example: 'Acme Tunisie' })
  name!: string;

  @ApiProperty({ enum: CLIENT_TYPES, enumName: 'ClientType', example: 'ENTREPRISE' })
  type!: ClientType;

  @ApiPropertyOptional({ nullable: true, example: 'Technologie' })
  industry!: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'SARL' })
  legalForm!: string | null;

  @ApiPropertyOptional({ nullable: true, example: '1234567/A/M/000' })
  taxId!: string | null;

  @ApiPropertyOptional({ nullable: true, example: '0123456X' })
  rne!: string | null;

  @ApiProperty({ example: 'contact@acme.tn' })
  email!: string;

  @ApiPropertyOptional({ nullable: true, example: '+216 71 123 456' })
  phone!: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'https://www.acme.tn' })
  website!: string | null;

  @ApiPropertyOptional({ nullable: true, example: '12 rue du Lac Léman' })
  address!: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'Les Berges du Lac' })
  city!: string | null;

  @ApiPropertyOptional({ nullable: true, example: '1053' })
  postalCode!: string | null;

  @ApiProperty({ example: 'Tunisie' })
  country!: string;

  @ApiPropertyOptional({ nullable: true })
  notes!: string | null;

  @ApiProperty({ enum: CLIENT_STATUSES, enumName: 'ClientStatus', example: 'ACTIF' })
  status!: ClientStatus;

  @ApiPropertyOptional({
    nullable: true,
    format: 'date-time',
    description: 'Date d’archivage (US-031)',
  })
  archivedAt!: string | null;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ format: 'date-time' })
  updatedAt!: string;
}
