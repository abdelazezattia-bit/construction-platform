import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateRevisionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  revisionLabel!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  submissionPackageId?: string;
}