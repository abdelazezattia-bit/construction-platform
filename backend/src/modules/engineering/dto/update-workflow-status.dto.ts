import {
  IsEnum,
  IsOptional,
  IsString,
} from 'class-validator';

import { WorkflowStatus } from '@prisma/client';

export class UpdateWorkflowStatusDto {
  @IsEnum(WorkflowStatus)
  status!: WorkflowStatus;

  @IsOptional()
  @IsString()
  remarks?: string;
}
