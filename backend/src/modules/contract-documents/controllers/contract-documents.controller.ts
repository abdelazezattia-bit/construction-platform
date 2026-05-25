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

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { CurrentUser } from '../../auth/decorators/current-user.decorator';

import { JwtPayload } from '../../auth/types/jwt-payload.type';

import { CreateContractDocumentDto } from '../dto/create-contract-document.dto';

import { ContractDocumentsService } from '../services/contract-documents.service';

@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/contract-documents')
export class ContractDocumentsController {
  constructor(
    private readonly contractDocumentsService: ContractDocumentsService,
  ) {}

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

      limits: {
        fileSize: 10 * 1024 * 1024,
      },

      fileFilter: (_req, file, callback) => {
        const allowedMimeTypes = [
          'application/pdf',
        ];

        if (
          !allowedMimeTypes.includes(file.mimetype)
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
        fileSize: 10 * 1024 * 1024,
      },

      fileFilter: (_req, file, callback) => {
        const allowedMimeTypes = [
          'application/pdf',
        ];

        if (
          !allowedMimeTypes.includes(file.mimetype)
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
  findAll(@Param('projectId') projectId: string) {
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