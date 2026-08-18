import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { UserRole } from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';

// Routes shaped as /tasks/:taskId/... (status, comments,
// attachments) carry no :projectId param, so the generic
// ProjectMemberGuard has nothing to check against. This guard
// resolves the task's actual project first, then applies the same
// membership check — and attaches request.projectMembership so
// ProjectRolesGuard keeps working unchanged on top of it.
@Injectable()
export class TaskProjectMemberGuard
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

    const taskId = request.params.taskId;

    const task =
      await this.prisma.task.findUnique({
        where: { id: taskId },

        select: { projectId: true },
      });

    if (!task) {
      throw new NotFoundException(
        'Task not found',
      );
    }

    const membership =
      await this.prisma.projectMember.findFirst(
        {
          where: {
            projectId: task.projectId,
            userId: user.sub,
          },
        },
      );

    if (!membership) {
      if (user.role === UserRole.ADMIN) {
        return true;
      }

      throw new ForbiddenException(
        'You are not a member of this project',
      );
    }

    request.projectMembership = membership;

    return true;
  }
}
