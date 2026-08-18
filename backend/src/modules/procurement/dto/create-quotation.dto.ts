import { Type } from 'class-transformer';

import {
  IsArray,
  IsDateString,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

import { QuotationLineItemInputDto } from './quotation-line-item-input.dto';

// Creates a quotation directly against a supplier — either as a
// formal RFQ reply (pass `rfqId`) or, for speed, logged straight
// into the materials database with no RFQ at all.
export class CreateQuotationDto {
  @IsString()
  supplierId!: string;

  @IsOptional()
  @IsString()
  rfqId?: string;

  @IsOptional()
  @IsString()
  quotationNumber?: string;

  @IsOptional()
  @IsDateString()
  quotationDate?: string;

  @IsOptional()
  @IsDateString()
  validUntil?: string;

  @IsOptional()
  @IsInt()
  deliveryDays?: number;

  @IsOptional()
  @IsString()
  notes?: string;

  // Fallback single price, used only when no line items are given.
  @IsOptional()
  @IsNumber()
  unitPrice?: number;

  @IsOptional()
  @IsNumber()
  totalPrice?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuotationLineItemInputDto)
  lineItems?: QuotationLineItemInputDto[];
}
