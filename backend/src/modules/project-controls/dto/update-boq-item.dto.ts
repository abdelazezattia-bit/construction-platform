import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import { DocumentCategory } from '@prisma/client';

export class UpdateBoqItemDto {
  @IsOptional()
  @IsString()
  itemNumber?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  subLocation?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsNumber()
  contractQuantity?: number;

  @IsOptional()
  @IsNumber()
  unitPrice?: number;

  @IsOptional()
  @IsEnum(DocumentCategory)
  category?: DocumentCategory;

  // The executed-to-date quantity, normally updated once a month
  // to track physical progress / productivity against this item.
  @IsOptional()
  @IsNumber()
  executedQuantity?: number;

  @IsOptional()
  @IsBoolean()
  isSectionHeader?: boolean;
}
