import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import { diskStorage } from 'multer';

import { extname } from 'path';

import {
  ProjectRole,
} from '@prisma/client';

import { JwtAuthGuard } from '../../../auth/guards/jwt-auth.guard';

import { CurrentUser } from '../../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../../auth/types/jwt-payload.type';

import { ProjectMemberGuard } from '../../../projects/guards/project-member.guard';

import { ProjectRolesGuard } from '../../../projects/guards/project-roles.guard';

import { ProjectRoles } from '../../../projects/decorators/project-roles.decorator';

import { ShopDrawingsService } from '../services/shop-drawings.service';

import { WorkflowService } from '../services/workflow.service';

import { RevisionFilesService } from '../services/revision-files.service';

import { CreateShopDrawingDto } from '../dto/create-shop-drawing.dto';

import { CreateRevisionDto } from '../dto/create-revision.dto';

import { SubmitRevisionDto } from '../dto/submit-revision.dto';

import { UploadRevisionFileDto } from '../dto/upload-revision-file.dto';

import { AddCommentDto } from '../dto/add-comment.dto';

import { WorkflowStatus } from '@prisma/client';

import { UpdateRevisionStatusDto } from '../dto/update-revision-status.dto';

@Controller(
  'projects/:projectId/engineering/shop-drawings',
)
@UseGuards(
  JwtAuthGuard,
  ProjectMemberGuard,
  ProjectRolesGuard,
)
export class ShopDrawingsController {
  constructor(
    private readonly shopDrawingsService: ShopDrawingsService,

    private readonly workflowService: WorkflowService,

    private readonly revisionFilesService: RevisionFilesService,
  ) {}

  @Get()
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.TECHNICAL_OFFICE,
    ProjectRole.SITE_ENGINEER,
    ProjectRole.VIEWER,
  )
  async getProjectDrawings(
    @Param('projectId') projectId: string,
  ) {
    return this.shopDrawingsService.getProjectDrawings(
      projectId,
    );
  }

  @Get(':drawingId')
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.TECHNICAL_OFFICE,
    ProjectRole.SITE_ENGINEER,
    ProjectRole.VIEWER,
  )
  async getDrawingById(
    @Param('drawingId') drawingId: string,
  ) {
    return this.shopDrawingsService.getDrawingById(
      drawingId,
    );
  }

  @Post()
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.TECHNICAL_OFFICE,
  )
  async createDrawing(
    @CurrentUser()
    user: JwtPayload,

    @Param('projectId')
    projectId: string,

    @Body()
    dto: CreateShopDrawingDto,
  ) {
    return this.shopDrawingsService.createDrawing({
      projectId,

      drawingNumber: dto.drawingNumber,

      title: dto.title,

      discipline: dto.discipline,

      description: dto.description,

      createdById: user.sub,
    });
  }

  @Post(':drawingId/revisions')
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.TECHNICAL_OFFICE,
  )
  async createRevision(
    @CurrentUser()
    user: JwtPayload,

    @Param('drawingId')
    drawingId: string,

    @Body()
    dto: CreateRevisionDto,
  ) {
    return this.shopDrawingsService.createInitialRevision({
      drawingId,

      revisionLabel:
        dto.revisionLabel,

      submittedById:
        user.sub,
    });
  }

  @Post(':drawingId/revisions/submit')
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.TECHNICAL_OFFICE,
  )
  async submitRevision(
    @CurrentUser()
    user: JwtPayload,

    @Param('drawingId')
    drawingId: string,

    @Body()
    dto: SubmitRevisionDto,
  ) {
    return this.workflowService.submitRevision({
      drawingId,

      revisionId:
        dto.revisionId,

      actedById:
        user.sub,
    });
  }

  @Get('revisions/:revisionId/files')
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.TECHNICAL_OFFICE,
    ProjectRole.SITE_ENGINEER,
    ProjectRole.VIEWER,
  )
  async getRevisionFiles(
    @Param('revisionId')
    revisionId: string,
  ) {
    return this.revisionFilesService.getRevisionFiles(
      revisionId,
    );
  }

  @Post('revisions/:revisionId/files')
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.TECHNICAL_OFFICE,
  )
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination:
          './uploads/shop-drawings',

        filename: (
          _req,
          file,
          callback,
        ) => {
          const uniqueName =
            Date.now() +
            '-' +
            Math.round(
              Math.random() * 1e9,
            );

          callback(
            null,
            `${uniqueName}${extname(
              file.originalname,
            )}`,
          );
        },
      }),
    }),
  )
  async uploadRevisionFile(
    @CurrentUser()
    user: JwtPayload,

    @Param('revisionId')
    revisionId: string,

    @UploadedFile()
    file: Express.Multer.File,

    @Body()
    dto: UploadRevisionFileDto,
  ) {
    return this.revisionFilesService.createRevisionFile({
      revisionId,

      uploadedById:
        user.sub,

      type: dto.type,

      purpose: dto.purpose,

      fileName:
        file.filename,

      originalName:
        file.originalname,

      mimeType:
        file.mimetype,

      extension:
        extname(
          file.originalname,
        ),

      fileSize:
        file.size,

      storageKey:
        file.path,

      storageProvider:
        'LOCAL',
    });
  }
  @Post(':drawingId/comments')
@ProjectRoles(
  ProjectRole.PROJECT_MANAGER,
  ProjectRole.TECHNICAL_OFFICE,
  ProjectRole.SITE_ENGINEER,
)
async addComment(
  @CurrentUser()
  user: JwtPayload,

  @Param('drawingId')
  drawingId: string,

  @Body()
  dto: AddCommentDto,
) {
  return this.workflowService.addComment({
    drawingId,

    revisionId:
      dto.revisionId,

    userId:
      user.sub,

    content:
      dto.content,

    isInternal:
      dto.isInternal,
  });
}
@Post(':drawingId/approve')
@ProjectRoles(
  ProjectRole.PROJECT_MANAGER,
  ProjectRole.TECHNICAL_OFFICE,
)
async approveRevision(
  @CurrentUser()
  user: JwtPayload,

  @Param('drawingId')
  drawingId: string,

  @Body()
  dto: UpdateRevisionStatusDto,
) {
  return this.workflowService.markRevisionApproved({
    drawingId,
    revisionId: dto.revisionId,
    actedById: user.sub,
    remarks: dto.remarks,
  });
}

@Post(':drawingId/reject')
@ProjectRoles(
  ProjectRole.PROJECT_MANAGER,
  ProjectRole.TECHNICAL_OFFICE,
)
async rejectRevision(
  @CurrentUser()
  user: JwtPayload,

  @Param('drawingId')
  drawingId: string,

  @Body()
  dto: UpdateRevisionStatusDto,
) {
  return this.workflowService.markRevisionRejected({
    drawingId,
    revisionId: dto.revisionId,
    actedById: user.sub,
    remarks: dto.remarks,
  });
}
}