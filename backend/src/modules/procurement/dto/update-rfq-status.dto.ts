import { IsEnum } from 'class-validator';

import { RFQStatus } from '@prisma/client';

export class UpdateRfqStatusDto {
  @IsEnum(RFQStatus)
  status!: RFQStatus;
}
