import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import {
  ProjectRole,
  UserRole,
} from '@prisma/client';

import { FileInterceptor } from '@nestjs/platform-express';

import { diskStorage } from 'multer';

import { extname } from 'path';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../../auth/guards/roles.guard';

import { Roles } from '../../auth/decorators/roles.decorator';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../auth/types/jwt-payload.type';

import { ProjectMemberGuard } from '../../projects/guards/project-member.guard';

import { ProjectRolesGuard } from '../../projects/guards/project-roles.guard';

import {
  ALL_PROJECT_ROLES,
  ProjectRoles,
} from '../../projects/decorators/project-roles.decorator';

import { TaskProjectMemberGuard } from '../guards/task-project-member.guard';

import { CreateTaskDto } from '../dto/create-task.dto';

import { UpdateTaskStatusDto } from '../dto/update-task-status.dto';

import { CreateTaskCommentDto } from '../dto/create-task-comment.dto';

import { TasksService } from '../services/tasks.service';

// Base auth only at class level — each route below picks its own
// project-scoping guard, since /tasks/:taskId/... routes have no
// :projectId param for the generic ProjectMemberGuard to check.
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
  ) {}

  @UseGuards(
    ProjectMemberGuard,
    ProjectRolesGuard,
  )
  @Roles(
    UserRole.ADMIN,
    UserRole.EMPLOYEE,
  )
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.TECHNICAL_OFFICE,
    ProjectRole.SITE_ENGINEER,
  )
  @Post('projects/:projectId/tasks')
  create(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body()
    createTaskDto: CreateTaskDto,
  ) {
    return this.tasksService.create(
      projectId,
      user.sub,
      createTaskDto,
    );
  }

  @UseGuards(
    ProjectMemberGuard,
    ProjectRolesGuard,
  )
  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('projects/:projectId/tasks')
  getProjectTasks(
    @Param('projectId') projectId: string,
  ) {
    return this.tasksService.getProjectTasks(
      projectId,
    );
  }

  @UseGuards(
    ProjectMemberGuard,
    ProjectRolesGuard,
  )
  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('projects/:projectId/dashboard')
  getProjectDashboard(
    @Param('projectId') projectId: string,
  ) {
    return this.tasksService.getProjectDashboard(
      projectId,
    );
  }

  @UseGuards(
    ProjectMemberGuard,
    ProjectRolesGuard,
  )
  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('projects/:projectId/activity-logs')
  getProjectActivityLogs(
    @Param('projectId') projectId: string,
  ) {
    return this.tasksService.getProjectActivityLogs(
      projectId,
    );
  }

  // Cross-project by design — a user's own task list spans every
  // project they're on, so there's no single :projectId to scope
  // against here.
  @Get('tasks/my-tasks')
  getMyTasks(
    @CurrentUser() user: JwtPayload,
  ) {
    return this.tasksService.getMyTasks(
      user.sub,
    );
  }

  @UseGuards(TaskProjectMemberGuard)
  @Patch('tasks/:taskId/status')
  updateTaskStatus(
    @Param('taskId') taskId: string,

    @Body()
    updateTaskStatusDto: UpdateTaskStatusDto,
  ) {
    return this.tasksService.updateStatus(
      taskId,
      updateTaskStatusDto,
    );
  }

  @UseGuards(TaskProjectMemberGuard)
  @Post('tasks/:taskId/comments')
  addComment(
    @Param('taskId') taskId: string,

    @CurrentUser() user: JwtPayload,

    @Body()
    createTaskCommentDto: CreateTaskCommentDto,
  ) {
    return this.tasksService.addComment(
      taskId,
      user.sub,
      createTaskCommentDto,
    );
  }

  @UseGuards(TaskProjectMemberGuard)
  @Get('tasks/:taskId/comments')
  getTaskComments(
    @Param('taskId') taskId: string,
  ) {
    return this.tasksService.getTaskComments(
      taskId,
    );
  }

  @UseGuards(TaskProjectMemberGuard)
  @Post('tasks/:taskId/attachments')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/tasks',

        filename: (_req, file, callback) => {
          const uniqueName =
            Date.now() +
            '-' +
            Math.round(Math.random() * 1e9);

          callback(
            null,
            `${uniqueName}${extname(file.originalname)}`,
          );
        },
      }),

      limits: {
        fileSize: 10 * 1024 * 1024,
      },

      fileFilter: (_req, file, callback) => {
        const allowedMimeTypes = [
          'application/pdf',
          'image/jpeg',
          'image/jpg',
          'image/png',
        ];

        if (
          !allowedMimeTypes.includes(
            file.mimetype,
          )
        ) {
          return callback(
            new BadRequestException(
              'Only PDF and image files are allowed',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  uploadAttachment(
    @Param('taskId') taskId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.tasksService.uploadAttachment(
      taskId,
      user.sub,
      file,
    );
  }

  @UseGuards(TaskProjectMemberGuard)
  @Get('tasks/:taskId/attachments')
  getTaskAttachments(
    @Param('taskId') taskId: string,
  ) {
    return this.tasksService.getTaskAttachments(
      taskId,
    );
  }
}
