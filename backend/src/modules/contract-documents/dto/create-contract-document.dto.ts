import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import {
  ContractDocumentType,
  Discipline,
  DocumentCategory,
} from '@prisma/client';

export class CreateContractDocumentDto {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(ContractDocumentType)
  type!: ContractDocumentType;

  @IsOptional()
  @IsEnum(DocumentCategory)
  category?: DocumentCategory;

  @IsOptional()
  @IsEnum(Discipline)
  discipline?: Discipline;

  @IsOptional()
  @IsString()
  documentNumber?: string;

  @IsOptional()
  @IsString()
  revisionLabel?: string;

  @IsOptional()
  @IsArray()
  tags?: string[];

  @IsOptional()
  @IsString()
  fileName?: string;

  @IsOptional()
  @IsString()
  filePath?: string;
}