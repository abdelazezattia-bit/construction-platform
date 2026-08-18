import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { Discipline, ItpStatus } from '@prisma/client';

export class UpdateItpDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsEnum(Discipline)
  discipline?: Discipline;

  @IsOptional()
  @IsEnum(ItpStatus)
  status?: ItpStatus;

  // Full replacement of the point list, including each point's
  // updated status/remarks/inspector as work progresses.
  @IsOptional()
  @IsArray()
  items?: Array<Record<string, unknown>>;
}
