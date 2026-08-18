import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../../prisma/prisma.service';

import {
  FileUploadPurpose,
  RevisionFileType,
} from '@prisma/client';

@Injectable()
export class RevisionFilesRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findById(id: string) {
    return this.prisma.revisionFile.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });
  }

  async findAllByRevision(
    revisionId: string,
  ) {
    return this.prisma.revisionFile.findMany({
      where: {
        revisionId,
        deletedAt: null,
      },

      include: {
        uploadedBy: {
          select: {
            id: true,
            fullName: true,
            jobTitle: true,
          },
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async create(data: {
    revisionId: string;

    type: RevisionFileType;

    purpose?: FileUploadPurpose;

    isPrimary?: boolean;

    fileName: string;

    originalName: string;

    mimeType: string;

    extension: string;

    fileSize: number;

    storageKey: string;

    storageProvider: string;

    uploadedById: string;
  }) {
    return this.prisma.revisionFile.create({
      data,
    });
  }

  async setPrimaryFile(
    revisionId: string,
    fileId: string,
  ) {
    await this.prisma.revisionFile.updateMany({
      where: {
        revisionId,
      },

      data: {
        isPrimary: false,
      },
    });

    return this.prisma.revisionFile.update({
      where: {
        id: fileId,
      },

      data: {
        isPrimary: true,
      },
    });
  }

  async softDelete(fileId: string) {
    return this.prisma.revisionFile.update({
      where: {
        id: fileId,
      },

      data: {
        deletedAt: new Date(),
      },
    });
  }
}