import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

function trimProfileName(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

export class UpdateMyProfileDto {
  @ApiProperty({ example: 'Yassine' })
  @Transform(({ value }) => trimProfileName(value))
  @IsString()
  @IsNotEmpty({ message: 'Le prénom est obligatoire.' })
  firstName!: string;

  @ApiProperty({ example: 'Ben Salem' })
  @Transform(({ value }) => trimProfileName(value))
  @IsString()
  @IsNotEmpty({ message: 'Le nom est obligatoire.' })
  lastName!: string;
}
