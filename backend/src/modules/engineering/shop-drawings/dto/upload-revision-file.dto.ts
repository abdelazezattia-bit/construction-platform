import {
  IsBoolean,
  IsEnum,
  IsOptional,
} from 'class-validator';

import {
  FileUploadPurpose,
  RevisionFileType,
} from '@prisma/client';

export class UploadRevisionFileDto {
  @IsEnum(RevisionFileType)
  type!: RevisionFileType;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  // Which stage this file represents — defaults to SUBMITTED.
  // Set to APPROVED_RETURNED when uploading the consultant's
  // approved/stamped copy after review comes back.
  @IsOptional()
  @IsEnum(FileUploadPurpose)
  purpose?: FileUploadPurpose;
}