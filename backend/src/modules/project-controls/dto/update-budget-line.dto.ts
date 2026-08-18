import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

import {
  CostClassification,
  HeadOfficeCostCategory,
  IndirectCostCategory,
} from '@prisma/client';

export class UpdateBudgetLineDto {
  @IsOptional()
  @IsEnum(CostClassification)
  costClassification?: CostClassification;

  @IsOptional()
  @IsString()
  boqItemId?: string;

  @IsOptional()
  @IsEnum(IndirectCostCategory)
  indirectCategory?: IndirectCostCategory;

  @IsOptional()
  @IsEnum(HeadOfficeCostCategory)
  headOfficeCategory?: HeadOfficeCostCategory;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  budgetedAmount?: number;

  @IsOptional()
  @IsNumber()
  actualAmount?: number;
}
