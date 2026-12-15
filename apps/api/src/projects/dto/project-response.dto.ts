import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  type ProjectClientSummaryDto,
  type ProjectDto,
  type ProjectMemberDto,
  type ProjectPriority,
  type ProjectStatus,
  type ProjectUserSummaryDto,
} from '@projectflow/shared';

class ProjectClientSummaryResponseDto implements ProjectClientSummaryDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id!: string;

  @ApiProperty({ example: 'Acme Tunisie' })
  name!: string;

  @ApiProperty({ example: 'ACTIF' })
  status!: string;
}

class ProjectUserSummaryResponseDto implements ProjectUserSummaryDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440001' })
  id!: string;

  @ApiProperty({ example: 'Mohamed' })
  firstName!: string;

  @ApiProperty({ example: 'Ben Ali' })
  lastName!: string;

  @ApiProperty({ example: 'mohamed@sje.tn' })
  email!: string;
}

class ProjectMemberResponseDto implements ProjectMemberDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440002' })
  userId!: string;

  @ApiProperty({ example: '2026-12-21T09:00:00.000Z' })
  joinedAt!: string;

  @ApiProperty({ type: ProjectUserSummaryResponseDto })
  user!: ProjectUserSummaryResponseDto;
}

export class ProjectResponseDto implements ProjectDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440010' })
  id!: string;

  @ApiProperty({ example: 'Plateforme SJE ProjectFlow' })
  name!: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  clientId!: string;

  @ApiProperty({ type: ProjectClientSummaryResponseDto })
  client!: ProjectClientSummaryResponseDto;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440001' })
  teamLeadId!: string;

  @ApiProperty({ type: ProjectUserSummaryResponseDto })
  teamLead!: ProjectUserSummaryResponseDto;

  @ApiPropertyOptional({ type: String, nullable: true, example: 'Refonte du portail client.' })
  description!: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: 'Livrer le MVP en février.' })
  objectives!: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: '2026-12-21T00:00:00.000Z' })
  startDate!: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: '2027-02-01T00:00:00.000Z' })
  deadline!: string | null;

  @ApiPropertyOptional({ type: Number, nullable: true, example: 4500 })
  budget!: number | null;

  @ApiProperty({ enum: PROJECT_PRIORITIES, enumName: 'Priority', example: 'MOYENNE' })
  priority!: ProjectPriority;

  @ApiProperty({ enum: PROJECT_STATUSES, enumName: 'ProjectStatus', example: 'PROPOSITION' })
  status!: ProjectStatus;

  @ApiProperty({ type: [String], example: ['Next.js', 'NestJS', 'PostgreSQL'] })
  technologies!: string[];

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: 'https://github.com/revenger101/ProjectFlow',
  })
  gitUrl!: string | null;

  @ApiProperty({ type: [ProjectMemberResponseDto] })
  members!: ProjectMemberResponseDto[];

  @ApiProperty({ example: '2026-12-21T09:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-12-21T09:00:00.000Z' })
  updatedAt!: string;
}
