import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { Discipline } from '@prisma/client';

export class CreateItpDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(Discipline)
  discipline?: Discipline;

  // Array of { sequence, activity, pointType, referenceStandard?, responsibleParty? }
  @IsArray()
  items!: Array<Record<string, unknown>>;
}
