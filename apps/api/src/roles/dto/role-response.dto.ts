import { ApiProperty } from '@nestjs/swagger';
import { ROLE_CODES, type RoleCode, type RoleDto } from '@projectflow/shared';

export class RoleResponseDto implements RoleDto {
  @ApiProperty({ format: 'uuid', example: '0b6a3f0e-8c1d-4b8e-9f5a-2d7c1e4a9b30' })
  id!: string;

  @ApiProperty({ enum: ROLE_CODES, enumName: 'RoleCode', example: 'TEAM_LEAD' })
  code!: RoleCode;

  @ApiProperty({ example: 'Team Lead' })
  label!: string;
}
