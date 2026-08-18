import {
  IsEnum,
  IsOptional,
} from 'class-validator';

import {
  FileUploadPurpose,
  SupplierDocumentType,
} from '@prisma/client';

export class UploadDocumentFileDto {
  @IsOptional()
  @IsEnum(FileUploadPurpose)
  purpose?: FileUploadPurpose;

  // Only meaningful when uploading against a supplier — which of
  // their standing documents (commercial registration, VAT
  // certificate, national address, IBAN) this file is.
  @IsOptional()
  @IsEnum(SupplierDocumentType)
  supplierDocumentType?: SupplierDocumentType;
}
