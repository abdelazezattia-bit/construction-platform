import {
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateSubmissionPackageDto {
  @IsOptional()
  @IsString()
  title?: string;
}
