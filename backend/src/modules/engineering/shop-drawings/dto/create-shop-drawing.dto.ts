import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

import { Discipline } from '@prisma/client';

export class CreateShopDrawingDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  drawingNumber!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title!: string;

  @IsEnum(Discipline)
  discipline!: Discipline;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;
}