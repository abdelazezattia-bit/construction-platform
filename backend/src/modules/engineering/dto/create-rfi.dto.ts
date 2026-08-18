import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { TaskPriority } from '@prisma/client';

export class CreateRfiDto {
  @IsString()
  subject!: string;

  @IsString()
  question!: string;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
