import {
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { Discipline } from '@prisma/client';

export class CreateDesignCalculationDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(Discipline)
  discipline?: Discipline;
}
