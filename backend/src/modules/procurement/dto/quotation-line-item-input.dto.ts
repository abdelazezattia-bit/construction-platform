import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import { DocumentCategory } from '@prisma/client';

// One priced material row within a quotation — used both when
// creating/replacing the full set of line items on a Quotation and
// as the shape returned by PDF auto-extraction (before the user has
// reviewed or completed it).
export class QuotationLineItemInputDto {
  @IsString()
  description!: string;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsNumber()
  quantity?: number;

  @IsOptional()
  @IsNumber()
  unitPrice?: number;

  @IsOptional()
  @IsNumber()
  totalPrice?: number;

  @IsOptional()
  @IsEnum(DocumentCategory)
  category?: DocumentCategory;

  @IsOptional()
  @IsString()
  notes?: string;
}
