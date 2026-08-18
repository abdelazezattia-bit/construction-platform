import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';

import {
  CostClassification,
  HeadOfficeCostCategory,
  IndirectCostCategory,
} from '@prisma/client';

export class CreateBudgetLineDto {
  @IsEnum(CostClassification)
  costClassification!: CostClassification;

  // Required when costClassification === DIRECT
  @ValidateIf(
    (dto) =>
      dto.costClassification === 'DIRECT',
  )
  @IsString()
  boqItemId?: string;

  // Required when costClassification === INDIRECT
  @ValidateIf(
    (dto) =>
      dto.costClassification === 'INDIRECT',
  )
  @IsEnum(IndirectCostCategory)
  indirectCategory?: IndirectCostCategory;

  // Required when costClassification === HEAD_OFFICE
  @ValidateIf(
    (dto) =>
      dto.costClassification ===
      'HEAD_OFFICE',
  )
  @IsEnum(HeadOfficeCostCategory)
  headOfficeCategory?: HeadOfficeCostCategory;

  @IsString()
  description!: string;

  @IsNumber()
  budgetedAmount!: number;

  @IsOptional()
  @IsNumber()
  actualAmount?: number;
}
