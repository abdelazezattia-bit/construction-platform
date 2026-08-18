import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class SubmitRevisionDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  remarks?: string;

  @IsString()
  @IsNotEmpty()
  revisionId!: string;
}