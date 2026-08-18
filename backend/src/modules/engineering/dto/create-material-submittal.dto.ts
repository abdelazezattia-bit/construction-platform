import {
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateMaterialSubmittalDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  manufacturer?: string;
}
