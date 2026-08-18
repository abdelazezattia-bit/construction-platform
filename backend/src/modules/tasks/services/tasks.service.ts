import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  ActivityAction,
  NotificationType,
  Prisma,
  TaskStatus,
} from '@prisma/client';

import { PrismaService } from '../../../prisma/prisma.service';

import { NotificationsGateway } from '../../notifications/gateways/notifications.gateway';

import { CreateTaskDto } from '../dto/create-task.dto';

import { UpdateTaskStatusDto } from '../dto/update-task-status.dto';

import { CreateTaskCommentDto } from '../dto/create-task-comment.dto';

const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  email: true,
  role: true,
  jobTitle: true,
  department: true,
  avatar: true,
  isActive: true,
} satisfies Prisma.UserSelect;

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,

    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  async create(
    projectId: string,
    userId: string,
    createTaskDto: CreateTaskDto,
  ) {
    const project =
      await this.prisma.project.findUnique({
        where: {
          id: projectId,
        },
      });

    if (!project) {
      throw new NotFoundException(
        'Project not found',
      );
    }

    if (createTaskDto.assignedToId) {
      const assignedUser =
        await this.prisma.user.findUnique({
          where: {
            id: createTaskDto.assignedToId,
          },
        });

      if (!assignedUser) {
        throw new NotFoundException(
          'Assigned user not found',
        );
      }
    }

    const task =
      await this.prisma.task.create({
        data: {
          title: createTaskDto.title,

          description:
            createTaskDto.description,

          priority:
            createTaskDto.priority,

          department:
            createTaskDto.department,

          startDate:
            createTaskDto.startDate
              ? new Date(
                  createTaskDto.startDate,
                )
              : undefined,

          dueDate:
            createTaskDto.dueDate
              ? new Date(
                  createTaskDto.dueDate,
                )
              : undefined,

          assignedToId:
            createTaskDto.assignedToId,

          projectId,

          createdById: userId,
        },

        include: {
          project: true,
          assignedTo: {
            select: SAFE_USER_SELECT,
          },
          createdBy: {
            select: SAFE_USER_SELECT,
          },
        },
      });

    await this.prisma.activityLog.create({
      data: {
        action:
          ActivityAction.TASK_CREATED,

        description: `Task "${task.title}" created`,

        projectId,

        userId,
      },
    });

    if (task.assignedToId) {
      const notification =
        await this.prisma.notification.create({
          data: {
            type:
              NotificationType.TASK_ASSIGNED,

            title: 'New Task Assigned',

            message: `You have been assigned to task "${task.title}"`,

            userId: task.assignedToId,
          },
        });

      this.notificationsGateway.sendNotification(
        task.assignedToId,
        notification,
      );
    }

    return task;
  }

  async getProjectTasks(projectId: string) {
    return this.prisma.task.findMany({
      where: {
        projectId,
      },

      include: {
        assignedTo: {
          select: SAFE_USER_SELECT,
        },
        createdBy: {
          select: SAFE_USER_SELECT,
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getMyTasks(userId: string) {
    return this.prisma.task.findMany({
      where: {
        assignedToId: userId,
      },

      include: {
        project: true,
        createdBy: {
          select: SAFE_USER_SELECT,
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async updateStatus(
    taskId: string,
    updateTaskStatusDto: UpdateTaskStatusDto,
  ) {
    const task =
      await this.prisma.task.findUnique({
        where: {
          id: taskId,
        },

        include: {
          assignedTo: true,
        },
      });

    if (!task) {
      throw new NotFoundException(
        'Task not found',
      );
    }

    const updatedTask =
      await this.prisma.task.update({
        where: {
          id: taskId,
        },

        data: {
          status:
            updateTaskStatusDto.status,

          completedAt:
            updateTaskStatusDto.status ===
            TaskStatus.COMPLETED
              ? new Date()
              : null,
        },

        include: {
          project: true,
          assignedTo: {
            select: SAFE_USER_SELECT,
          },
          createdBy: {
            select: SAFE_USER_SELECT,
          },
        },
      });

    await this.prisma.activityLog.create({
      data: {
        action:
          ActivityAction.TASK_STATUS_CHANGED,

        description: `Task "${task.title}" status changed to ${updateTaskStatusDto.status}`,

        projectId: task.projectId,

        userId: task.createdById,
      },
    });

    if (task.assignedToId) {
      const notification =
        await this.prisma.notification.create({
          data: {
            type:
              NotificationType.TASK_STATUS_UPDATED,

            title: 'Task Status Updated',

            message: `Task "${task.title}" changed to ${updateTaskStatusDto.status}`,

            userId: task.assignedToId,
          },
        });

      this.notificationsGateway.sendNotification(
        task.assignedToId,
        notification,
      );
    }

    return updatedTask;
  }

  async addComment(
    taskId: string,
    userId: string,
    createTaskCommentDto: CreateTaskCommentDto,
  ) {
    const task =
      await this.prisma.task.findUnique({
        where: {
          id: taskId,
        },

        include: {
          assignedTo: true,
        },
      });

    if (!task) {
      throw new NotFoundException(
        'Task not found',
      );
    }

    const comment =
      await this.prisma.taskComment.create({
        data: {
          content:
            createTaskCommentDto.content,

          taskId,

          userId,
        },

        include: {
          user: {
            select: SAFE_USER_SELECT,
          },
          task: true,
        },
      });

    await this.prisma.activityLog.create({
      data: {
        action:
          ActivityAction.TASK_COMMENT_ADDED,

        description: `Comment added to task "${task.title}"`,

        projectId: task.projectId,

        userId,
      },
    });

    if (task.assignedToId) {
      const notification =
        await this.prisma.notification.create({
          data: {
            type:
              NotificationType.TASK_COMMENT_ADDED,

            title: 'New Task Comment',

            message: `New comment added to task "${task.title}"`,

            userId: task.assignedToId,
          },
        });

      this.notificationsGateway.sendNotification(
        task.assignedToId,
        notification,
      );
    }

    return comment;
  }

  async getTaskComments(taskId: string) {
    return this.prisma.taskComment.findMany({
      where: {
        taskId,
      },

      include: {
        user: {
          select: SAFE_USER_SELECT,
        },
      },

      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async uploadAttachment(
    taskId: string,
    userId: string,
    file: Express.Multer.File,
  ) {
    const task =
      await this.prisma.task.findUnique({
        where: {
          id: taskId,
        },

        include: {
          assignedTo: true,
        },
      });

    if (!task) {
      throw new NotFoundException(
        'Task not found',
      );
    }

    if (!file) {
      throw new BadRequestException(
        'File is required',
      );
    }

    const attachment =
      await this.prisma.taskAttachment.create({
        data: {
          fileName: file.filename,

          filePath: file.path,

          mimeType: file.mimetype,

          taskId,

          uploadedById: userId,
        },

        include: {
          uploadedBy: {
            select: SAFE_USER_SELECT,
          },
          task: true,
        },
      });

    await this.prisma.activityLog.create({
      data: {
        action:
          ActivityAction.TASK_ATTACHMENT_UPLOADED,

        description: `File "${file.originalname}" uploaded to task "${task.title}"`,

        projectId: task.projectId,

        userId,
      },
    });

    if (task.assignedToId) {
      const notification =
        await this.prisma.notification.create({
          data: {
            type:
              NotificationType.TASK_ATTACHMENT_UPLOADED,

            title: 'New Task Attachment',

            message: `New attachment uploaded to task "${task.title}"`,

            userId: task.assignedToId,
          },
        });

      this.notificationsGateway.sendNotification(
        task.assignedToId,
        notification,
      );
    }

    return attachment;
  }

  async getTaskAttachments(taskId: string) {
    return this.prisma.taskAttachment.findMany({
      where: {
        taskId,
      },

      include: {
        uploadedBy: {
          select: SAFE_USER_SELECT,
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getProjectActivityLogs(
    projectId: string,
  ) {
    return this.prisma.activityLog.findMany({
      where: {
        projectId,
      },

      include: {
        user: {
          select: SAFE_USER_SELECT,
        },
      },

      orderBy: {
        createdAt: 'desc',
      },

      take: 100,
    });
  }

  async getProjectDashboard(
    projectId: string,
  ) {
    const project =
      await this.prisma.project.findUnique({
        where: { id: projectId },
      });

    if (!project) {
      throw new NotFoundException(
        'Project not found',
      );
    }

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const totalTasks =
      await this.prisma.task.count({
        where: {
          projectId,
        },
      });

    const openTasks =
      await this.prisma.task.count({
        where: {
          projectId,
          status: TaskStatus.OPEN,
        },
      });

    const inProgressTasks =
      await this.prisma.task.count({
        where: {
          projectId,
          status:
            TaskStatus.IN_PROGRESS,
        },
      });

    const completedTasks =
      await this.prisma.task.count({
        where: {
          projectId,
          status:
            TaskStatus.COMPLETED,
        },
      });

    const blockedTasks =
      await this.prisma.task.count({
        where: {
          projectId,
          status: TaskStatus.BLOCKED,
        },
      });

    const delayedTasks =
      await this.prisma.task.count({
        where: {
          projectId,

          dueDate: {
            lt: new Date(),
          },

          status: {
            not:
              TaskStatus.COMPLETED,
          },
        },
      });

    const totalDocuments =
      await this.prisma.contractDocument.count({
        where: {
          projectId,
        },
      });

    const documentsThisMonth =
      await this.prisma.contractDocument.count({
        where: {
          projectId,
          createdAt: { gte: startOfMonth },
        },
      });

    const pendingSubmittals =
      await this.prisma.shopDrawingRevision.count({
        where: {
          drawing: { projectId },
          status: {
            in: ['SUBMITTED', 'UNDER_REVIEW'],
          },
        },
      });

    const underReviewSubmittals =
      await this.prisma.shopDrawingRevision.count({
        where: {
          drawing: { projectId },
          status: 'UNDER_REVIEW',
        },
      });

    const upcomingDeadlines =
      await this.prisma.task.findMany({
        where: {
          projectId,
          dueDate: { not: null },
          status: {
            notIn: ['COMPLETED', 'CANCELLED'],
          },
        },

        orderBy: { dueDate: 'asc' },

        take: 5,

        select: {
          id: true,
          title: true,
          dueDate: true,
          priority: true,
          status: true,
        },
      });

    const generalActivity =
      await this.prisma.activityLog.findMany({
        where: {
          projectId,
        },

        include: {
          user: {
            select: SAFE_USER_SELECT,
          },
        },

        orderBy: {
          createdAt: 'desc',
        },

        take: 10,
      });

    const engineeringActivity =
      await this.prisma.engineeringActivityLog.findMany(
        {
          where: {
            projectId,
          },

          include: {
            user: {
              select: SAFE_USER_SELECT,
            },
          },

          orderBy: {
            createdAt: 'desc',
          },

          take: 10,
        },
      );

    const recentActivities = [
      ...generalActivity,
      ...engineeringActivity,
    ]
      .sort(
        (a, b) =>
          b.createdAt.getTime() -
          a.createdAt.getTime(),
      )
      .slice(0, 10)
      .map((log) => ({
        id: log.id,
        description: log.description,
        userName: log.user.fullName,
        createdAt: log.createdAt,
      }));

    const members =
      await this.prisma.projectMember.findMany({
        where: {
          projectId,
        },

        orderBy: {
          assignedAt: 'desc',
        },

        take: 8,

        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              jobTitle: true,
              avatar: true,
            },
          },
        },
      });

    return {
      project,
      totalTasks,
      openTasks,
      inProgressTasks,
      completedTasks,
      blockedTasks,
      delayedTasks,
      totalDocuments,
      documentsThisMonth,
      pendingSubmittals,
      underReviewSubmittals,
      upcomingDeadlines,
      recentActivities,
      team: members.map((member) => ({
        id: member.user.id,
        fullName: member.user.fullName,
        jobTitle: member.user.jobTitle,
        avatar: member.user.avatar,
        projectRole: member.projectRole,
      })),
    };
  }
}