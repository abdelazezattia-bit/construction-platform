import {
  IsDateString,
  IsOptional,
  IsString,
} from 'class-validator';

export class SelectQuotationDto {
  @IsOptional()
  @IsDateString()
  expectedDeliveryDate?: string;

  @IsOptional()
  @IsString()
  budgetLineId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
