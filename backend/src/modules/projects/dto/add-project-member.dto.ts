import { IsEnum, IsUUID } from 'class-validator';

import { UserRole } from '@prisma/client';

export class AddProjectMemberDto {
  @IsUUID()
  userId!: string;

  @IsEnum(UserRole)
  role!: UserRole;
}