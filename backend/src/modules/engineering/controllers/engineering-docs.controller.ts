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

import { CreateRfiDto } from '../dto/create-rfi.dto';

import { AnswerRfiDto } from '../dto/answer-rfi.dto';

import { CreateMethodStatementDto } from '../dto/create-method-statement.dto';

import { CreateDesignCalculationDto } from '../dto/create-design-calculation.dto';

import { CreateMaterialSubmittalDto } from '../dto/create-material-submittal.dto';

import { UpdateWorkflowStatusDto } from '../dto/update-workflow-status.dto';

import { CreateSubmissionPackageDto } from '../dto/create-submission-package.dto';

import { EngineeringDocsService } from '../services/engineering-docs.service';

const engineeringFileInterceptor =
  FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/engineering',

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
  });

// Edit access (create/update/upload/answer/close) is limited to
// the project manager and technical office — this is their
// department. Every GET route below explicitly re-opens itself to
// all project roles via @ProjectRoles(...ALL_PROJECT_ROLES).
@UseGuards(
  JwtAuthGuard,
  ProjectMemberGuard,
  ProjectRolesGuard,
)
@ProjectRoles(
  ProjectRole.PROJECT_MANAGER,
  ProjectRole.TECHNICAL_OFFICE,
)
@Controller('projects/:projectId/engineering')
export class EngineeringDocsController {
  constructor(
    private readonly engineeringDocsService: EngineeringDocsService,

    private readonly documentFilesService: DocumentFilesService,
  ) {}

  // Shared helper for the "upload another file" routes below —
  // every document type just supplies which DocumentFile FK column
  // owns its files.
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

  // ---- Master Document Register ----

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('document-register')
  getDocumentRegister(
    @Param('projectId') projectId: string,
  ) {
    return this.engineeringDocsService.getDocumentRegister(
      projectId,
    );
  }

  // ---- RFIs ----

  @Post('rfi')
  @UseInterceptors(engineeringFileInterceptor)
  createRfi(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: CreateRfiDto,
  ) {
    return this.engineeringDocsService.createRfi(
      projectId,
      user.sub,
      dto,
      file,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('rfi')
  getRfis(
    @Param('projectId') projectId: string,
  ) {
    return this.engineeringDocsService.getRfis(
      projectId,
    );
  }

  @Post('rfi/:id/files')
  @UseInterceptors(engineeringFileInterceptor)
  uploadRfiFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.uploadDocumentFile(
      'rfiId',
      id,
      user,
      file,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('rfi/:id/files')
  getRfiFiles(@Param('id') id: string) {
    return this.listDocumentFiles(
      'rfiId',
      id,
    );
  }

  @Patch('rfi/:id/answer')
  answerRfi(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: AnswerRfiDto,
  ) {
    return this.engineeringDocsService.answerRfi(
      id,
      user.sub,
      dto,
    );
  }

  @Patch('rfi/:id/close')
  closeRfi(@Param('id') id: string) {
    return this.engineeringDocsService.closeRfi(
      id,
    );
  }

  // ---- Method Statements ----

  @Post('method-statements')
  @UseInterceptors(engineeringFileInterceptor)
  createMethodStatement(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: CreateMethodStatementDto,
  ) {
    return this.engineeringDocsService.createMethodStatement(
      projectId,
      user.sub,
      dto,
      file,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('method-statements')
  getMethodStatements(
    @Param('projectId') projectId: string,
  ) {
    return this.engineeringDocsService.getMethodStatements(
      projectId,
    );
  }

  @Post('method-statements/:id/files')
  @UseInterceptors(engineeringFileInterceptor)
  uploadMethodStatementFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.uploadDocumentFile(
      'methodStatementId',
      id,
      user,
      file,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('method-statements/:id/files')
  getMethodStatementFiles(
    @Param('id') id: string,
  ) {
    return this.listDocumentFiles(
      'methodStatementId',
      id,
    );
  }

  @Patch('method-statements/:id/status')
  updateMethodStatementStatus(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: UpdateWorkflowStatusDto,
  ) {
    return this.engineeringDocsService.updateMethodStatementStatus(
      id,
      user.sub,
      dto,
    );
  }

  // ---- Design Calculations ----

  @Post('design-calculations')
  @UseInterceptors(engineeringFileInterceptor)
  createDesignCalculation(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: CreateDesignCalculationDto,
  ) {
    return this.engineeringDocsService.createDesignCalculation(
      projectId,
      user.sub,
      dto,
      file,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('design-calculations')
  getDesignCalculations(
    @Param('projectId') projectId: string,
  ) {
    return this.engineeringDocsService.getDesignCalculations(
      projectId,
    );
  }

  @Post('design-calculations/:id/files')
  @UseInterceptors(engineeringFileInterceptor)
  uploadDesignCalculationFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.uploadDocumentFile(
      'designCalculationId',
      id,
      user,
      file,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('design-calculations/:id/files')
  getDesignCalculationFiles(
    @Param('id') id: string,
  ) {
    return this.listDocumentFiles(
      'designCalculationId',
      id,
    );
  }

  @Patch('design-calculations/:id/status')
  updateDesignCalculationStatus(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: UpdateWorkflowStatusDto,
  ) {
    return this.engineeringDocsService.updateDesignCalculationStatus(
      id,
      user.sub,
      dto,
    );
  }

  // ---- Material Submittals ----

  @Post('material-submittals')
  @UseInterceptors(engineeringFileInterceptor)
  createMaterialSubmittal(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: CreateMaterialSubmittalDto,
  ) {
    return this.engineeringDocsService.createMaterialSubmittal(
      projectId,
      user.sub,
      dto,
      file,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('material-submittals')
  getMaterialSubmittals(
    @Param('projectId') projectId: string,
  ) {
    return this.engineeringDocsService.getMaterialSubmittals(
      projectId,
    );
  }

  @Post('material-submittals/:id/files')
  @UseInterceptors(engineeringFileInterceptor)
  uploadMaterialSubmittalFile(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile()
    file: Express.Multer.File,

    @Body() dto: UploadDocumentFileDto,
  ) {
    return this.uploadDocumentFile(
      'materialSubmittalId',
      id,
      user,
      file,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('material-submittals/:id/files')
  getMaterialSubmittalFiles(
    @Param('id') id: string,
  ) {
    return this.listDocumentFiles(
      'materialSubmittalId',
      id,
    );
  }

  @Patch('material-submittals/:id/status')
  updateMaterialSubmittalStatus(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,

    @Body() dto: UpdateWorkflowStatusDto,
  ) {
    return this.engineeringDocsService.updateMaterialSubmittalStatus(
      id,
      user.sub,
      dto,
    );
  }

  // ---- Submission Packages ----

  @Post('submission-packages')
  createSubmissionPackage(
    @Param('projectId') projectId: string,

    @Body() dto: CreateSubmissionPackageDto,
  ) {
    return this.engineeringDocsService.createSubmissionPackage(
      projectId,
      dto,
    );
  }

  @ProjectRoles(...ALL_PROJECT_ROLES)
  @Get('submission-packages')
  getSubmissionPackages(
    @Param('projectId') projectId: string,
  ) {
    return this.engineeringDocsService.getSubmissionPackages(
      projectId,
    );
  }

  @Patch('submission-packages/:id/revisions/:revisionId')
  addRevisionToPackage(
    @Param('id') id: string,

    @Param('revisionId') revisionId: string,
  ) {
    return this.engineeringDocsService.addRevisionToPackage(
      id,
      revisionId,
    );
  }

  @Patch('submission-packages/:id/submit')
  submitPackage(
    @Param('id') id: string,

    @CurrentUser() user: JwtPayload,
  ) {
    return this.engineeringDocsService.submitPackage(
      id,
      user.sub,
    );
  }
}
