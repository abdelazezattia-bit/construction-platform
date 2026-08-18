import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { UserRole } from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class ProjectMemberGuard
  implements CanActivate
{
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest();

    const user = request.user;

    const projectId =
      request.params.projectId;

    const membership =
      await this.prisma.projectMember.findFirst({
        where: {
          projectId,

          userId: user.sub,
        },
      });

    // A real membership always wins — an admin who's also been
    // deliberately given a narrower project role (e.g. VIEWER, for
    // testing) is treated as that role, not upgraded. Only when
    // they have no membership at all does the platform admin
    // bypass fall through: they run the platform and shouldn't be
    // locked out of a project nobody remembered to add them to.
    if (!membership) {
      if (user.role === UserRole.ADMIN) {
        return true;
      }

      throw new ForbiddenException(
        'You are not a member of this project',
      );
    }

    request.projectMembership =
      membership;

    return true;
  }
}