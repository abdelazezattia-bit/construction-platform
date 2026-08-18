import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

import { DocumentCategory } from '@prisma/client';

export class CreateBoqItemDto {
  // Not required on a section header — a divider row like "SECTION
  // A: CIVIL WORKS" has nothing to number.
  @ValidateIf((dto) => !dto.isSectionHeader)
  @IsString()
  itemNumber?: string;

  // Station / area / zone — lets the same CSI item number repeat
  // across locations without colliding.
  @IsOptional()
  @IsString()
  location?: string;

  // Finer subdivision within the location (e.g. "Valve Chamber"
  // within "Lifting Station 26") — usually left blank on section
  // headers, set on real line items.
  @IsOptional()
  @IsString()
  subLocation?: string;

  @IsString()
  description!: string;

  @ValidateIf((dto) => !dto.isSectionHeader)
  @IsString()
  unit?: string;

  @ValidateIf((dto) => !dto.isSectionHeader)
  @IsNumber()
  contractQuantity?: number;

  @ValidateIf((dto) => !dto.isSectionHeader)
  @IsNumber()
  unitPrice?: number;

  @IsOptional()
  @IsEnum(DocumentCategory)
  category?: DocumentCategory;

  // A discipline/section divider carried over from the source BOQ
  // — no quantity, price or executed value of its own, shown in
  // the table for context but excluded from every total.
  @IsOptional()
  @IsBoolean()
  isSectionHeader?: boolean;
}
