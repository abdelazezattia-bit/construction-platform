import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  EngineeringActivityAction,
  FileUploadPurpose,
  RevisionFileType,
} from '@prisma/client';

import { RevisionsRepository } from '../repositories/revisions.repository';

import { RevisionFilesRepository } from '../repositories/revision-files.repository';

import { WorkflowRepository } from '../repositories/workflow.repository';

@Injectable()
export class RevisionFilesService {
  constructor(
    private readonly revisionsRepository: RevisionsRepository,

    private readonly revisionFilesRepository: RevisionFilesRepository,

    private readonly workflowRepository: WorkflowRepository,
  ) {}

  async getRevisionFiles(
    revisionId: string,
  ) {
    const revision =
      await this.revisionsRepository.findById(
        revisionId,
      );

    if (!revision) {
      throw new NotFoundException(
        'Revision not found',
      );
    }

    return this.revisionFilesRepository.findAllByRevision(
      revisionId,
    );
  }

  async createRevisionFile(data: {
    revisionId: string;

    type: RevisionFileType;

    purpose?: FileUploadPurpose;

    fileName: string;

    originalName: string;

    mimeType: string;

    extension: string;

    fileSize: number;

    storageKey: string;

    storageProvider: string;

    uploadedById: string;
  }) {
    const revision =
      await this.revisionsRepository.findById(
        data.revisionId,
      );

    if (!revision) {
      throw new NotFoundException(
        'Revision not found',
      );
    }

    const file =
      await this.revisionFilesRepository.create({
        revisionId:
          data.revisionId,

        type: data.type,

        purpose: data.purpose,

        fileName:
          data.fileName,

        originalName:
          data.originalName,

        mimeType:
          data.mimeType,

        extension:
          data.extension,

        fileSize:
          data.fileSize,

        storageKey:
          data.storageKey,

        storageProvider:
          data.storageProvider,

        uploadedById:
          data.uploadedById,
      });

    await this.workflowRepository.createActivityLog({
      projectId:
        revision.drawing.projectId,

      drawingId:
        revision.drawingId,

      revisionId:
        revision.id,

      userId:
        data.uploadedById,

      action:
        EngineeringActivityAction.FILE_UPLOADED,

      description: `Uploaded file ${data.originalName}`,

      metadata: {
        fileId: file.id,

        fileName:
          data.originalName,

        type: data.type,
      },
    });

    return file;
  }

  async setPrimaryFile(
    revisionId: string,
    fileId: string,
  ) {
    const revision =
      await this.revisionsRepository.findById(
        revisionId,
      );

    if (!revision) {
      throw new NotFoundException(
        'Revision not found',
      );
    }

    return this.revisionFilesRepository.setPrimaryFile(
      revisionId,
      fileId,
    );
  }

  async deleteFile(
    fileId: string,
  ) {
    const file =
      await this.revisionFilesRepository.findById(
        fileId,
      );

    if (!file) {
      throw new NotFoundException(
        'File not found',
      );
    }

    return this.revisionFilesRepository.softDelete(
      fileId,
    );
  }
}