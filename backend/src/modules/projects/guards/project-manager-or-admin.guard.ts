import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';

// Managing who's on a project's team, and what role they hold, is
// sensitive — restricted to that project's PROJECT_MANAGER or a
// system ADMIN. A system ADMIN doesn't need to already be a member
// of the project (this is what lets an admin appoint the very
// first project manager).
@Injectable()
export class ProjectManagerOrAdminGuard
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

    if (user.role === 'ADMIN') {
      return true;
    }

    const projectId =
      request.params.id ??
      request.params.projectId;

    const membership =
      await this.prisma.projectMember.findFirst(
        {
          where: {
            projectId,
            userId: user.sub,
            projectRole: 'PROJECT_MANAGER',
          },
        },
      );

    if (!membership) {
      throw new ForbiddenException(
        'Only the project manager or a system admin can manage project membership',
      );
    }

    return true;
  }
}
