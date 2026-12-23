import { IsString, MaxLength } from 'class-validator';

export class SaveSectionDto {
  // An empty string is allowed: it clears the section.
  @IsString()
  @MaxLength(50000)
  content!: string;
}