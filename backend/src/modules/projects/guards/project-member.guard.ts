import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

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

    if (!membership) {
      throw new ForbiddenException(
        'You are not a member of this project',
      );
    }

    request.projectMembership =
      membership;

    return true;
  }
}