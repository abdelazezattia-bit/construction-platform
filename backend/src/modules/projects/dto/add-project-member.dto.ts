import {
  IsEnum,
  IsUUID,
} from 'class-validator';

import { ProjectRole } from '@prisma/client';

export class AddProjectMemberDto {
  @IsUUID()
  userId!: string;

  @IsEnum(ProjectRole)
  projectRole!: ProjectRole;
}