import {
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateMethodStatementDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;
}
