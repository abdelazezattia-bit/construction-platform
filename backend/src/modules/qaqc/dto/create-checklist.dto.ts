import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { Discipline } from '@prisma/client';

export class CreateChecklistDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsEnum(Discipline)
  discipline?: Discipline;

  @IsOptional()
  @IsString()
  wirId?: string;

  // Array of { sequence, description }
  @IsArray()
  items!: Array<Record<string, unknown>>;
}
