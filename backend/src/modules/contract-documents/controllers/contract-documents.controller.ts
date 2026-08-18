import {
  BadRequestException,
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
  UserRole,
} from '@prisma/client';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../../auth/guards/roles.guard';

import { Roles } from '../../auth/decorators/roles.decorator';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../auth/types/jwt-payload.type';

import { ProjectMemberGuard } from '../../projects/guards/project-member.guard';

import { ProjectRolesGuard } from '../../projects/guards/project-roles.guard';

import { ProjectRoles } from '../../projects/decorators/project-roles.decorator';

import { CreateContractDocumentDto } from '../dto/create-contract-document.dto';

import { ContractDocumentsService } from '../services/contract-documents.service';

@UseGuards(
  JwtAuthGuard,
  ProjectMemberGuard,
  RolesGuard,
  ProjectRolesGuard,
)
@Controller('projects/:projectId/contract-documents')
export class ContractDocumentsController {
  constructor(
    private readonly contractDocumentsService: ContractDocumentsService,
  ) {}

  @Roles(
    UserRole.ADMIN,
    UserRole.EMPLOYEE,
  )
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.TECHNICAL_OFFICE,
    ProjectRole.CONTRACTS,
  )
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/contracts',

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

      // Scanned, multi-page contracts routinely land north of
      // 10MB — 25MB gives real-world signed contracts room without
      // opening the door to arbitrarily large uploads.
      limits: {
        fileSize: 25 * 1024 * 1024,
      },

      fileFilter: (_req, file, callback) => {
        const allowedMimeTypes = [
          'application/pdf',
        ];

        if (
          !allowedMimeTypes.includes(
            file.mimetype,
          )
        ) {
          return callback(
            new BadRequestException(
              'Only PDF files are allowed',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  create(
    @Param('projectId') projectId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile() file: Express.Multer.File,

    @Body()
    createContractDocumentDto: CreateContractDocumentDto,
  ) {
    return this.contractDocumentsService.create(
      projectId,
      user.sub,
      {
        ...createContractDocumentDto,

        fileName: file?.filename,

        filePath: file?.path,
      },
    );
  }

  @Roles(
    UserRole.ADMIN,
    UserRole.EMPLOYEE,
  )
  @ProjectRoles(
    ProjectRole.PROJECT_MANAGER,
    ProjectRole.TECHNICAL_OFFICE,
    ProjectRole.CONTRACTS,
  )
  @Post(':documentId/new-version')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/contracts',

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
        fileSize: 25 * 1024 * 1024,
      },

      fileFilter: (_req, file, callback) => {
        const allowedMimeTypes = [
          'application/pdf',
        ];

        if (
          !allowedMimeTypes.includes(
            file.mimetype,
          )
        ) {
          return callback(
            new BadRequestException(
              'Only PDF files are allowed',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  uploadNewVersion(
    @Param('documentId') documentId: string,

    @CurrentUser() user: JwtPayload,

    @UploadedFile() file: Express.Multer.File,

    @Body()
    createContractDocumentDto: CreateContractDocumentDto,
  ) {
    return this.contractDocumentsService.uploadNewVersion(
      documentId,
      user.sub,
      {
        ...createContractDocumentDto,

        fileName: file?.filename,

        filePath: file?.path,
      },
    );
  }

  @Get()
  findAll(
    @Param('projectId') projectId: string,
  ) {
    return this.contractDocumentsService.getProjectDocuments(
      projectId,
    );
  }

  @Get(':documentId/history')
  getDocumentHistory(
    @Param('documentId') documentId: string,
  ) {
    return this.contractDocumentsService.getDocumentHistory(
      documentId,
    );
  }
}