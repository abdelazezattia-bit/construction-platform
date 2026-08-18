import { IsEnum } from 'class-validator';

import { ProcurementRequestStatus } from '@prisma/client';

export class UpdateProcurementRequestStatusDto {
  @IsEnum(ProcurementRequestStatus)
  status!: ProcurementRequestStatus;
}
