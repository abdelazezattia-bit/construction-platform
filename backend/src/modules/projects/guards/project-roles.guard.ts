import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import {
  ProjectRole,
  UserRole,
} from '@prisma/client';

import { PROJECT_ROLES_KEY } from '../decorators/project-roles.decorator';

@Injectable()
export class ProjectRolesGuard
  implements CanActivate
{
  constructor(
    private readonly reflector: Reflector,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean {
    const requiredRoles =
      this.reflector.getAllAndOverride<
        ProjectRole[]
      >(PROJECT_ROLES_KEY, [
        context.getHandler(),

        context.getClass(),
      ]);

    if (!requiredRoles) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest();

    // A platform admin with no explicit membership on this project
    // was already let through by ProjectMemberGuard for that exact
    // reason — don't turn around and block them here for lacking
    // the membership record this check would otherwise require.
    if (request.user?.role === UserRole.ADMIN) {
      return true;
    }

    const membership =
      request.projectMembership;

    if (!membership) {
      throw new ForbiddenException(
        'Project membership not found',
      );
    }

    const hasRole =
      requiredRoles.includes(
        membership.projectRole,
      );

    if (!hasRole) {
      throw new ForbiddenException(
        'Insufficient project permissions',
      );
    }

    return true;
  }
}