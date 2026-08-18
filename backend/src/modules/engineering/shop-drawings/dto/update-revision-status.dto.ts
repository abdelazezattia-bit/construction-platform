import {
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class UpdateRevisionStatusDto {
  @IsString()
  @IsNotEmpty()
  revisionId!: string;

  @IsOptional()
  @IsString()
  remarks?: string;
}