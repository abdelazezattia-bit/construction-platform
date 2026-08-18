import { Type } from 'class-transformer';

import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { QuotationStatus } from '@prisma/client';

import { QuotationLineItemInputDto } from './quotation-line-item-input.dto';

export class UpdateQuotationDto {
  @IsOptional()
  @IsString()
  supplierId?: string;

  @IsOptional()
  @IsString()
  quotationNumber?: string;

  @IsOptional()
  @IsDateString()
  quotationDate?: string;

  @IsOptional()
  @IsNumber()
  unitPrice?: number;

  @IsOptional()
  @IsNumber()
  totalPrice?: number;

  @IsOptional()
  @IsInt()
  deliveryDays?: number;

  @IsOptional()
  @IsDateString()
  validUntil?: string;

  @IsOptional()
  @IsEnum(QuotationStatus)
  status?: QuotationStatus;

  @IsOptional()
  @IsString()
  notes?: string;

  // When present, replaces the quotation's entire set of line items
  // with this array (full post-creation editing — reorder, edit any
  // field, add or remove rows — in one call), and `totalPrice` is
  // recomputed as their sum. Omit this field entirely to leave the
  // existing line items untouched.
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuotationLineItemInputDto)
  lineItems?: QuotationLineItemInputDto[];
}
