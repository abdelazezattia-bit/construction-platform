import { SetMetadata } from '@nestjs/common';

import { ProjectRole } from '@prisma/client';

export const PROJECT_ROLES_KEY =
  'project_roles';

export const ProjectRoles = (
  ...roles: ProjectRole[]
) => SetMetadata(PROJECT_ROLES_KEY, roles);

// Every project role — spread this into @ProjectRoles(...) on a
// route to explicitly open it to any project member, overriding a
// more restrictive class-level @ProjectRoles(...) on the same
// controller (route-level metadata wins over class-level).
export const ALL_PROJECT_ROLES: ProjectRole[] =
  Object.values(ProjectRole);
