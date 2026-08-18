import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class ApproveRevisionDto {
  @IsString()
  @IsNotEmpty()
  approvalId!: string;

  @IsString()
  @IsNotEmpty()
  revisionId!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  remarks?: string;
}