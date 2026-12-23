import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateCdcDto {
  // TODO (T-017, Mohamed): once Project exists, take the client from the project.
  @IsOptional()
  @IsUUID()
  clientId?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;
}