import {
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

import { FileInterceptor } from '@nestjs/platform-express';

import { diskStorage } from 'multer';

import { extname } from 'path';

import { ProjectRole } from '@prisma/client';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../auth/types/jwt-payload.type';

import { ProjectMemberGuard } from '../../projects/guards/project-member.guard';

import { ProjectRolesGuard } from '../../projects/guards/project-roles.guard';

import {
  ALL_PROJECT_ROLES,
  ProjectRoles,
} from '../../projects/decorators/project-roles.decorator';

import {
  DocumentFileParentField,
  DocumentFilesService,
} from '../../document-files/services/document-files.service';

import { UploadDocumentFileDto } from '../../document-files/dto/upload-document-file.dto';

import { CreateInspectionRequestDto } from '../dto/create-inspection-request.dto';

import { UpdateMirStatusDto } from '../dto/update-mir-status.dto';

import { UpdateWirStatusDto } from '../dto/update-wir-status.dto';

import { CreateItpDto } from '../dto/create-itp.dto';

import { UpdateItpDto } from '../dto/update-itp.dto';

import { CreateNcrDto } from '../dto/create-ncr.dto';

import { UpdateNcrDto } from '../dto/update-ncr.dto';

import { CreatePunchItemDto } from '../dto/create-punch-item.dto';

import { UpdatePunchItemDto } from '../dto/update-punch-item.dto';

import { CreateChecklistDto } from '../dto/create-checklist.dto';

import { UpdateChecklistDto } from '../dto/update-checklist.dto';

import { QaqcService } from '../services/qaqc.service';

const qaqcFileInterceptor = FileInterceptor(
  'file',
  {
    storage: diskStorage({
      destination: './uploads/qaqc',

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
  },
);

// Edit access is limited to the project manager, technical
// office (material requests/receipts), QA/QC and site engineers —
// the roles that actually run inspections and quality on site.
// Every GET route re-opens itself to all project roles.
@UseGuards(
  JwtAuthGuard,
  ProjectMemberGuard,
  ProjectRolesGuard,
)
@ProjectRoles(
  ProjectRole.PROJECT_MANAGER,
  ProjectRole.TECHNICAL_OFFICE,
  ProjectRole.QA_QC,
  ProjectRole.SITE_ENGINEER,
)
@Controller('projects/:projectId/qaqc')
export class QaqcController {
  constructor(
    private readonly qaqcService: QaqcService,

    private readonly documentFilesService: DocumentFilesService,
  ) {}

  private uploadDocumentFile(
    parentField: DocumentFileParentField,
    id: string,
    user: JwtPayload,
    file: Express.Multer.File,
    dto: UploadDocumentFileDto,
  ) {
    return this.documentFilesService.upload(
      parentField,
      id,
      user.sub,
      dto.purpose,
      file,
    );
  }

  private listDocumentFiles(
    parentField: DocumentFileParentField,
    id: string,
  ) {
    return this.documentFilesService.list(
      parentField,
      id,
    );
  }

  // ---- MIR (Material Inspection Requests) ----

  @Post('mir')
  @UseInterceptors(qaqcFileInterceptor)
  createMir(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: CreateInspectionRequestDto,
  ) {
    return this.qaqcService.createMir(
      projectId,
      user.sub,
      dto,
      file,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('mir')
  getMirs(
    @Param('projectId') projectId: string,
  ) {
    return this.qaqcService.getProjectMirs(
      projectId,
    );
  }

  @Post('mir/:id/files')
  @UseInterceptors(qaqcFileInterceptor)
  uploadMirFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.uploadDocumentFile(
      'materialInspectionRequestId',
      id,
      user,
      file,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('mir/:id/files')
  getMirFiles(@Param('id') id: string) {
    return this.listDocumentFiles(
      'materialInspectionRequestId',
      id,
    );
  }

  @Patch('mir/:id/status')
  updateMirStatus(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: UpdateMirStatusDto,
  ) {
    return this.qaqcService.updateMirStatus(
      id,
      user.sub,
      dto,
    );
  }

  // ---- WIR (Work Inspection Requests) ----

  @Post('wir')
  @UseInterceptors(qaqcFileInterceptor)
  createWir(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: CreateInspectionRequestDto,
  ) {
    return this.qaqcService.createWir(
      projectId,
      user.sub,
      dto,
      file,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('wir')
  getWirs(
    @Param('projectId') projectId: string,
  ) {
    return this.qaqcService.getProjectWirs(
      projectId,
    );
  }

  @Post('wir/:id/files')
  @UseInterceptors(qaqcFileInterceptor)
  uploadWirFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.uploadDocumentFile(
      'workInspectionRequestId',
      id,
      user,
      file,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('wir/:id/files')
  getWirFiles(@Param('id') id: string) {
    return this.listDocumentFiles(
      'workInspectionRequestId',
      id,
    );
  }

  @Patch('wir/:id/status')
  updateWirStatus(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: UpdateWirStatusDto,
  ) {
    return this.qaqcService.updateWirStatus(
      id,
      user.sub,
      dto,
    );
  }

  // ---- Inspection Test Plans (ITP) ----

  @Post('itp')
  createItp(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: CreateItpDto,
  ) {
    return this.qaqcService.createItp(
      projectId,
      user.sub,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('itp')
  getItps(
    @Param('projectId') projectId: string,
  ) {
    return this.qaqcService.getProjectItps(
      projectId,
    );
  }

  @Patch('itp/:id')
  updateItp(
    @Param('id') id: string,

    @Body() dto: UpdateItpDto,
  ) {
    return this.qaqcService.updateItp(
      id,
      dto,
    );
  }

  @Post('itp/:id/files')
  @UseInterceptors(qaqcFileInterceptor)
  uploadItpFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.uploadDocumentFile(
      'inspectionTestPlanId',
      id,
      user,
      file,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('itp/:id/files')
  getItpFiles(@Param('id') id: string) {
    return this.listDocumentFiles(
      'inspectionTestPlanId',
      id,
    );
  }

  // ---- Non-Conformance Reports (NCR) ----

  @Post('ncr')
  createNcr(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: CreateNcrDto,
  ) {
    return this.qaqcService.createNcr(
      projectId,
      user.sub,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('ncr')
  getNcrs(
    @Param('projectId') projectId: string,
  ) {
    return this.qaqcService.getProjectNcrs(
      projectId,
    );
  }

  @Patch('ncr/:id')
  updateNcr(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: UpdateNcrDto,
  ) {
    return this.qaqcService.updateNcr(
      id,
      user.sub,
      dto,
    );
  }

  @Post('ncr/:id/files')
  @UseInterceptors(qaqcFileInterceptor)
  uploadNcrFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.uploadDocumentFile(
      'ncrId',
      id,
      user,
      file,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('ncr/:id/files')
  getNcrFiles(@Param('id') id: string) {
    return this.listDocumentFiles(
      'ncrId',
      id,
    );
  }

  // ---- Punch List / Snag Items ----

  @Post('punch-list')
  createPunchItem(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: CreatePunchItemDto,
  ) {
    return this.qaqcService.createPunchItem(
      projectId,
      user.sub,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('punch-list')
  getPunchItems(
    @Param('projectId') projectId: string,
  ) {
    return this.qaqcService.getProjectPunchItems(
      projectId,
    );
  }

  @Patch('punch-list/:id')
  updatePunchItem(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: UpdatePunchItemDto,
  ) {
    return this.qaqcService.updatePunchItem(
      id,
      user.sub,
      dto,
    );
  }

  @Post('punch-list/:id/files')
  @UseInterceptors(qaqcFileInterceptor)
  uploadPunchItemFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.uploadDocumentFile(
      'punchListItemId',
      id,
      user,
      file,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('punch-list/:id/files')
  getPunchItemFiles(
    @Param('id') id: string,
  ) {
    return this.listDocumentFiles(
      'punchListItemId',
      id,
    );
  }

  // ---- Quality Checklists ----

  @Post('checklists')
  createChecklist(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: CreateChecklistDto,
  ) {
    return this.qaqcService.createChecklist(
      projectId,
      user.sub,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('checklists')
  getChecklists(
    @Param('projectId') projectId: string,
  ) {
    return this.qaqcService.getProjectChecklists(
      projectId,
    );
  }

  @Patch('checklists/:id')
  updateChecklist(
    @Param('id') id: string,

    @Body() dto: UpdateChecklistDto,
  ) {
    return this.qaqcService.updateChecklist(
      id,
      dto,
    );
  }

  @Post('checklists/:id/files')
  @UseInterceptors(qaqcFileInterceptor)
  uploadChecklistFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.uploadDocumentFile(
      'qualityChecklistId',
      id,
      user,
      file,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('checklists/:id/files')
  getChecklistFiles(
    @Param('id') id: string,
  ) {
    return this.listDocumentFiles(
      'qualityChecklistId',
      id,
    );
  }

  // ---- QA/QC Register ----

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('register')
  getQaqcRegister(
    @Param('projectId') projectId: string,
  ) {
    return this.qaqcService.getQaqcRegister(
      projectId,
    );
  }
}
